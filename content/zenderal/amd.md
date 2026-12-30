Zenderal runs on AMD Radeon cards. It detects your card and picks AMD-friendly upscaling and frame generation, so there's little to set up. This page helps you check it, tune it and, if you want, try Neural Rendering.

> **Still experimental**
> The mods behind this have had far less testing on Radeon than on NVIDIA. If something here doesn't match what you see, tell us on the [Discord](https://discord.com/invite/aunT9MdevX).

---

## What works on Radeon

| Feature | On AMD | Setup |
| ------- | ------ | ----- |
| **Upscaling** | AMD FSR, through Bottled Shaders | Automatic. Check it once |
| **Frame generation** | Intel XeFG x2, through Theo's Render Pipeline (TRP) | Automatic. Experimental |
| **Neural Rendering** ("DLSS 5") | Beta, and very heavy | Off. You can turn it on yourself |
| **DLSS, NVIDIA frame generation, Reflex** | Not available | Need an NVIDIA RTX card |

XeFG is made by Intel, but it runs on AMD cards too.

---

## Set it up

### 1. Prepare your PC

1. Install the latest driver from **AMD Software: Adrenalin Edition**.
2. In AMD Software, turn these **off** for the game: **Fluid Motion Frames (AFMF)**, **Anti-Lag**, **Radeon Chill**, **Radeon Boost** and **Radeon Super Resolution**.
3. Close Lossless Scaling, OptiScaler and any other upscaler or frame generation tool.
4. Keep the game in **borderless** mode, as Zenderal ships it.

### 2. Check upscaling

1. In game, press **Insert** and open **Display → Upscaling**.
2. Set **Method** to **AMD FSR**, if it isn't already.
3. Set **Upscale Preset** from the [AMD table on the Performance page](#performance/recommended-settings).
4. On an RX 9000-series card, tick **Use Runtime FSR4**.
5. Leave **Frame Generation** on this page **off**. TRP does it.
6. Press **Ctrl + S**.

### 3. Check frame generation

1. Press **End** and open the **Frame generation** tab.
2. **Provider** should say **Intel XeFG**. Keep the **Multiplier** at **x2**.
3. If the game runs below about 60 FPS without it, turn frame generation **off**. It feels floaty at low frame rates.
4. Press **Apply**, play for a few minutes, then press **Save as default**.

---

## Try Neural Rendering

This is optional, and most players should leave it off. It takes a lot of FPS, even on fast cards.

- TRP's author has tested it on **one** Radeon card, an **RX 7900 GRE**. There it added about **30 ms to each frame** at reduced quality, enough to hold the game to roughly 30 FPS or less.
- **RX 7000 and 9000** cards are the target. **RX 6000** may work. RX 6000 and 9000 cards are both untested.
- It hasn't been tested on a Radeon together with Bottled Shaders, which Zenderal uses.

To try it:

1. Save your game first.
2. Press **End**. In the **Frame generation** tab, turn frame generation **off** for now.
3. Open the **Neural Rendering** tab and set the runtime to **HIP/ZLUDA**.
4. Set **Placement** to **Before upscaling** and use **one** pass.
5. Set the **NR input resolution** to **50%** and **Execution** to **Regular (wait)**.
6. Turn on **Neural Rendering** and press **Apply**.
7. If it runs well, press **Save as default**. You can then try frame generation again.

To undo it, untick **Neural Rendering**, press **Apply**, then **Save as default**.

---

## If something goes wrong

#### Upscaling shows DLSS, or the image looks wrong

Press **Insert**, open **Display → Upscaling** and set **Method** to **AMD FSR**. Press **Ctrl + S** and restart the game.

#### Frame generation won't start

Update your AMD driver, check the game is in borderless mode, and make sure Fluid Motion Frames and other frame generation tools are off. In Mod Organizer 2, **TheosRenderPipeline Standard** and **TheosRenderPipeline Universal** must both be ticked, with Universal below Standard. The game still runs without frame generation.

#### Crashes or freezes with Neural Rendering on

Turn it off. If you have a Ryzen CPU with built-in graphics, that can crash it: turn off the integrated GPU in Windows **Device Manager → Display adapters**, but only if your monitor is plugged into the Radeon card. If Neural Rendering stops responding, TRP turns it off until you restart the game.

#### The HIP/ZLUDA option is greyed out or reports a missing driver

Install the latest AMD Software driver, then restart your PC. Check that both TheosRenderPipeline mods are ticked in Mod Organizer 2.

#### Low FPS

Lower the **Upscale Preset** one step, then follow the [quick wins](#performance/quick-wins).

---

## Send us your results

Radeon reports help everyone with an AMD card. Post in the [Discord](https://discord.com/invite/aunT9MdevX) with:

- Your **graphics card** and **AMD driver version**.
- **`TheosRenderPipeline.log`**, from `Documents\My Games\Skyrim Special Edition\SKSE`. Copy it **before** you start the game again, because each launch overwrites it.
- Your FPS, and what worked or didn't.
