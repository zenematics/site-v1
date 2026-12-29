# Decodes one of RSI's holo-viewer meshes (OpenCTM, MG2 compression) into a minimal GLB: positions and indices only,
# in the mesh's own units (centimetres), for the Star Citizen page's hangar (src/starcitizen/ship3d.js).
#   python scripts/ctm-to-glb.py ship.ctm ship-raw.glb
# Find a ship's .ctm on its RSI pledge-store page: open the Technical specs tab, then look for the `ctm` prop on the
# holo viewer's React component (e.g. /media/tz3cozg51fyi7r/source/ANVIL_ARROW2.ctm), or search the page's data for
# ".ctm". Then weld, simplify, scale to metres and meshopt-compress the raw GLB with @gltf-transform (installed
# outside the project; see the Star Citizen section of CLAUDE.md) and put it in public/uploads/starcitizen/ships/.
# Needs numpy. Normals and UVs are dropped: ship3d.js builds its own normals.
import lzma, struct, sys, json
import numpy as np


def main(src, dst):
    b = open(src, 'rb').read()
    p = 0

    def u32():
        nonlocal p
        v = struct.unpack_from('<I', b, p)[0]
        p += 4
        return v

    def f32():
        nonlocal p
        v = struct.unpack_from('<f', b, p)[0]
        p += 4
        return v

    def fourcc():
        nonlocal p
        v = b[p:p + 4]
        p += 4
        return v

    def string():
        nonlocal p
        n = u32()
        s = b[p:p + n]
        p += n
        return s

    assert fourcc() == b'OCTM'
    version = u32()
    method = fourcc()
    vc, tc, uvc, atc, flags = u32(), u32(), u32(), u32(), u32()
    comment = string()
    print(src, 'v', version, method, 'verts', vc, 'tris', tc, 'uv', uvc, 'attr', atc, 'flags', flags, comment[:60])

    def unpack(count, size, signed):
        nonlocal p
        packed = u32()
        props = b[p:p + 5]
        p += 5
        data = b[p:p + packed]
        p += packed
        d = props[0]
        lc = d % 9
        d //= 9
        lp = d % 5
        pb = d // 5
        dict_size = struct.unpack('<I', props[1:5])[0]
        dec = lzma.LZMADecompressor(format=lzma.FORMAT_RAW, filters=[{'id': lzma.FILTER_LZMA1, 'dict_size': dict_size, 'lc': lc, 'lp': lp, 'pb': pb}])
        out = dec.decompress(data, max_length=count * size * 4)
        assert len(out) == count * size * 4, (len(out), count * size * 4)
        t = np.frombuffer(out, dtype=np.uint8).reshape(4, size, count)  # byte plane, component, element
        v = (t[0].astype(np.uint32) << 24) | (t[1].astype(np.uint32) << 16) | (t[2].astype(np.uint32) << 8) | t[3].astype(np.uint32)
        v = v.T.copy()  # element, component
        if signed:
            s = np.where(v & 1, -((v.astype(np.int64) + 1) >> 1), v.astype(np.int64) >> 1)
            return s
        return v.astype(np.int64)

    if method == b'MG2\x00':
        assert fourcc() == b'MG2H'
        vprec = f32()
        nprec = f32()
        lo = np.array([f32(), f32(), f32()])
        hi = np.array([f32(), f32(), f32()])
        div = np.array([u32(), u32(), u32()])
        size = (hi - lo) / div
        assert fourcc() == b'VERT'
        iv = unpack(vc, 3, False)
        assert fourcc() == b'GIDX'
        gi = unpack(vc, 1, False)[:, 0]
        gi = np.cumsum(gi)
        # Restore vertices: x is delta-coded within runs of the same grid cell.
        verts = np.zeros((vc, 3), dtype=np.float64)
        prev_g = -1
        prev_dx = 0
        zdiv = div[0] * div[1]
        ydiv = div[0]
        for i in range(vc):
            g = int(gi[i])
            gz = g // zdiv
            r = g - gz * zdiv
            gy = r // ydiv
            gx = r - gy * ydiv
            origin = np.array([gx, gy, gz]) * size + lo
            dx = int(iv[i, 0])
            if g == prev_g:
                dx += prev_dx
            verts[i] = [vprec * dx + origin[0], vprec * iv[i, 1] + origin[1], vprec * iv[i, 2] + origin[2]]
            prev_g = g
            prev_dx = dx
        assert fourcc() == b'INDX'
        ix = unpack(tc, 3, False).tolist()
        M = 0xFFFFFFFF  # the C decoder works in uint32, so deltas wrap
        for i in range(tc):
            if i >= 1:
                ix[i][0] = (ix[i][0] + ix[i - 1][0]) & M
            ix[i][2] = (ix[i][2] + ix[i][0]) & M
            if i >= 1 and ix[i][0] == ix[i - 1][0]:
                ix[i][1] = (ix[i][1] + ix[i - 1][1]) & M
            else:
                ix[i][1] = (ix[i][1] + ix[i][0]) & M
        ix = np.array(ix, dtype=np.int64)
    else:
        raise SystemExit('unsupported method %r' % method)

    assert ix.max() < vc, (ix.max(), vc)
    pos = verts.astype(np.float32)
    idx = ix.astype(np.uint32).reshape(-1)
    print('bounds', pos.min(0), pos.max(0))

    pb_ = pos.tobytes()
    ib = idx.tobytes()
    binbuf = pb_ + ib
    gltf = {
        'asset': {'version': '2.0'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0}],
        'meshes': [{'primitives': [{'attributes': {'POSITION': 0}, 'indices': 1}]}],
        'buffers': [{'byteLength': len(binbuf)}],
        'bufferViews': [
            {'buffer': 0, 'byteOffset': 0, 'byteLength': len(pb_), 'target': 34962},
            {'buffer': 0, 'byteOffset': len(pb_), 'byteLength': len(ib), 'target': 34963},
        ],
        'accessors': [
            {'bufferView': 0, 'componentType': 5126, 'count': vc, 'type': 'VEC3', 'min': pos.min(0).tolist(), 'max': pos.max(0).tolist()},
            {'bufferView': 1, 'componentType': 5125, 'count': len(idx), 'type': 'SCALAR'},
        ],
    }
    js = json.dumps(gltf).encode()
    js += b' ' * ((4 - len(js) % 4) % 4)
    binbuf += b'\0' * ((4 - len(binbuf) % 4) % 4)
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binbuf))
    out += struct.pack('<II', len(js), 0x4E4F534A) + js
    out += struct.pack('<II', len(binbuf), 0x004E4942) + binbuf
    open(dst, 'wb').write(out)
    print('wrote', dst, len(out))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
