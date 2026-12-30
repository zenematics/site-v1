Everything you need to know to install, run and update Zenderal, a Wabbajack modlist for Enderal: Forgotten Stories (Special Edition). Read it before you install.

> **Beta build**
> Zenderal is in testing. Expect bugs and breaking changes between updates. Report anything you find in the [Discord](https://discord.com/invite/aunT9MdevX).

---

## Requirements

| Requirement   | Details                                                                     |
| ------------- | --------------------------------------------------------------------------- |
| Enderal SE    | Enderal: Forgotten Stories (Special Edition) **2.1.4** on **Steam**, set to English |
| Skyrim SE     | Must be **owned** on **Steam**. It doesn't need to be installed             |
| Platform      | Windows only. Steam Deck and Linux are not supported                        |
| Installer     | The latest [Wabbajack](https://www.wabbajack.org/)                          |
| Runtimes      | [Visual C++ 2015–2022 Redistributable (x64)](https://aka.ms/vs/17/release/vc_redist.x64.exe) and the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) |
| Page file     | At least **40 GB** on an SSD (see [Page file](#readme/page-file))           |
| Nexus account | Required. Premium is recommended but not needed                             |

**Steam only.** GOG and other versions of Enderal or Skyrim are not supported.

**Runtimes.** SKSE and most of its plugins need the Visual C++ runtime, and Wabbajack needs WebView2 for the Nexus login. Windows 10 and 11 usually have both, but install them anyway: if they're already there, the installers just repair them.

**Nexus Premium** lets Wabbajack download everything automatically. On a free account, Wabbajack opens each mod's download page and you click through them one by one. It works, it just takes much longer.

---

## Recommended specs

Zenderal's graphics run on Bottled Shaders (a Community Shaders fork) with DLSS, frame generation and Neural Rendering, so the GPU matters most. These figures are a starting point while we gather data from testers.

| Component | Minimum                                    |
| --------- | ------------------------------------------ |
| CPU       | Intel Core i5 (recent generation) or equivalent |
| GPU       | NVIDIA RTX 30-series or equivalent         |
| Storage   | SSD                                        |

A performance profile for lower-end hardware is planned.

---

## Disk space

| Folder    | Size     | Notes                                       |
| --------- | -------- | ------------------------------------------- |
| Downloads | ~120 GB  | Any drive. Keep it if you want faster updates |
| Install   | ~210 GB  | Install on an **SSD**                       |
| Total     | ~330 GB  | Plus about 25 GB for Enderal SE itself in Steam, and 40 GB for the [page file](#readme/page-file) |

You can delete the downloads folder once the game runs, but Wabbajack will then download everything again on the next update.

---

## Page file

The page file is disk space Windows uses as extra memory when your RAM is full. Zenderal loads a lot of textures, meshes and scripts, and if Windows can't grow the page file fast enough the game crashes to desktop, often after a long session or on loading a big area like Ark. A fixed, large page file stops that, even with 32 GB of RAM.

1. Press **Win + R**, type `sysdm.cpl` and press **Enter**.
2. Open the **Advanced** tab, and under **Performance** click **Settings**.
3. Open the **Advanced** tab again, and under **Virtual memory** click **Change**.
4. Untick **Automatically manage paging file size for all drives**.
5. Pick your fastest SSD with at least 40 GB free (ideally the one Zenderal is on), choose **Custom size** and set **Initial size** to `40000` and **Maximum size** to `40000` (MB).
6. Click **Set**, then **OK** on each window, and restart your PC.

**One page file is enough.** Leave the other drives on **No paging file**, but keep at least a small one on `C:` (Windows needs it to save crash dumps). Never put it on a hard drive.

**Not enough room?** Use `20000` as the initial size and `40000` as the maximum. A smaller page file is better than none, but crashes that mention memory in the [crash log](#readme/troubleshooting) mean it needs to be bigger.

---

## Before you install

Do these eight things before you open Wabbajack. Tick each one off as you go. Your ticks are saved in this browser.

- [ ] **Own Enderal SE and Skyrim SE on Steam**
  Install **Enderal: Forgotten Stories (Special Edition)**. Skyrim Special Edition only has to be **owned**, not installed: Enderal SE brings every Skyrim file the list needs.
- [ ] **Clean-install Enderal SE**
  Uninstall it in Steam, delete whatever is left in its game folder, then reinstall. Leftover files from old mods are the most common cause of a broken install, such as the [Dismembering Framework error](#readme/troubleshooting). Stay on Steam's current version, **Enderal SE 2.1.4**, which runs on Skyrim's Anniversary Edition engine (1.7 and later). If you switched to the **enderal_2.0.12.4** beta for an older Zenderal release, switch back to **Default Public Version** under **Properties → Game Versions & Betas**.
- [ ] **Set Enderal SE to English**
  In Steam, **Properties → Language → English**.
- [ ] **Launch Enderal SE once from Steam**
  Let it reach the main menu, then quit. This creates the settings files and registry entries Wabbajack uses to find the game.
- [ ] **Pick safe folders on an SSD**
  Keep Wabbajack, the downloads and the install out of `Program Files`, `Downloads`, `Documents`, the Desktop and the game's own folder. `C:\Wabbajack`, `D:\WJDownloads` and `D:\Zenderal` work well. You need about **350 GB** free, which leaves some working room (see [Disk space](#readme/disk-space)).
- [ ] **Install the runtimes**
  Install the [Visual C++ 2015–2022 Redistributable (x64)](https://aka.ms/vs/17/release/vc_redist.x64.exe) and the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) (the Evergreen Bootstrapper). If Windows already has them, the installers repair them.
- [ ] **Set a 40 GB page file**
  On an SSD, with a fixed size. The steps are in [Page file](#readme/page-file).
- [ ] **Pause your antivirus**
  Or add exclusions for those three folders. Some antivirus programs quarantine files halfway through the install.

---

## Installation

Zenderal is listed in the Wabbajack gallery as a non-featured list, so it's hidden until you turn on unofficial lists.

1. Open Wabbajack and go to **Browse Modlists**.
2. Enable the filter to show unofficial (non-featured) lists, search for **Zenderal**, and choose it.
3. Log in to Nexus when Wabbajack asks.
4. Set the **download location** and the **install location** (on an SSD), then start the install.
5. When it finishes, Wabbajack gives you a link to the install folder. Open it and run **ModOrganizer.exe**.
6. In Mod Organizer 2, launch Zenderal from the executable dropdown at the top right.

---

## First launch

Always launch the game through Mod Organizer 2. Starting Enderal from Steam runs the unmodded game.

### Starting a new game

When you start a new game, Zenderal runs a few setup tasks in the background. **Let them finish before you enter a new cell**, meaning before you go through a door or into a new area. Moving on too early can leave parts of the list unconfigured.

---

## DLSS and frame generation

Zenderal comes set up for DLSS (through Bottled Shaders) and frame generation (through [Theo's Render Pipeline](#dlss)). It needs a few things from your PC that Wabbajack can't set for you. Check these before your first launch:

- **Update your GPU driver.** Install the latest NVIDIA Game Ready or Studio driver. Older drivers are the most common reason frame generation doesn't start.
- **Stop the NVIDIA App overriding the game.** Set every **DLSS Override** for `SkyrimSE.exe` to **Use the 3D application setting** and turn **Smooth Motion** off, in both its program and global settings.
- **Use only one source of DLSS or frame generation.** Close Lossless Scaling, AMD Fluid Motion Frames, OptiScaler, DLSS Swapper and similar tools, and leave Bottled Shaders' own frame generation off on NVIDIA and AMD cards. Zenderal's look comes from Bottled Shaders, not an ENB, so don't add an ENB on top: its anti-aliasing and frame generation clash with Zenderal's.
- **Stay in borderless windowed mode.** Zenderal ships set to borderless. Frame generation doesn't work in exclusive fullscreen.
- **Let the game handle display scaling.** If Windows scaling is above 100%, set `SkyrimSE.exe` in the `Stock game` folder to override high DPI scaling with **Application**, and run the game at your monitor's native resolution.
- **Turn on hardware-accelerated GPU scheduling** in Windows graphics settings, then restart your PC.

Press **Insert** in game for upscaling and **End** for frame generation. Step-by-step instructions, error messages and fixes are on the [DLSS & Frame Gen](#dlss) page.

On an AMD card, follow the [AMD Radeon guide](#amd). To get more FPS, fix stutter or set things up on an Intel GPU, see the [Performance](#performance) page.

---

## Updating

Whether saves carry over is decided **per release**. Each update says whether it keeps your saves or needs a new game.

1. Read the release notes in the Discord before you update.
2. Back up your saves. They live in your install folder under `profiles\<profile name>\saves`. Copy them somewhere outside the Zenderal folder.
3. Install the latest Zenderal from the Wabbajack gallery with the **same** download and install locations, and tick **Overwrite installation**.
4. If the release keeps saves, copy them back.

Updating wipes anything in the install folder that isn't part of the list, including mods you added yourself.

---

## Troubleshooting

### Where to find crash logs

Zenderal includes **Crash Logger**, which writes a log every time the game crashes to desktop and opens it in your text editor straight away. You'll find all of them in:

```
Documents\My Games\Skyrim Special Edition\SKSE
```

- Each crash is saved as `crash-` followed by the date and time, such as `crash-2026-10-30-00-08-16.log`. Sort the folder by date to find the newest one.
- It's the **Skyrim** Special Edition folder, not the Enderal one, even though you're playing Enderal.
- If your Documents folder is synced by **OneDrive**, the path starts with `OneDrive\Documents` instead. Typing `shell:Personal` into File Explorer's address bar opens whichever Documents folder Windows uses, so it finds it either way.
- The last 20 crash logs are kept, and older ones are deleted.

**If the game freezes** instead of crashing, press **Ctrl + Shift + F12** while it's frozen. Crash Logger then writes a `threaddump-` log to the same folder showing what the game was stuck on.

When you report a crash in the Zenderal [Discord](https://discord.com/invite/aunT9MdevX), attach the whole log file rather than a screenshot or a pasted part of it, and say what you were doing when it happened.

### "Dismembering Framework.esm is missing"

The game closes on startup with a **DismemberingFramework: Fatal Error** saying the required plugin `Dismembering Framework.esm` is missing.

![DismemberingFramework fatal error: the required plugin "Dismembering Framework.esm" is missing, with details saying form "limbKeyword" was not found](uploads/dismembering-framework-error.png)

Despite what the message says, the mod is part of Zenderal and you don't need to install it by hand. Ignore the advice to redo a manual installation, and don't report it to the mod's author. The error means Zenderal was installed onto an Enderal SE setup that wasn't ready for it. There are two usual causes:

- **Enderal SE wasn't a clean install.** Leftover files from earlier mods in the game folder get mixed in with Zenderal's and break its plugins.
- **Enderal SE was never launched before installing.** Without that first run, the game's settings files and registry entries don't exist yet, so Wabbajack can't set the list up properly.

To fix it, redo the setup in order:

1. Uninstall Enderal SE in Steam, delete whatever is left in its game folder, and reinstall it.
2. Launch Enderal SE from Steam, let it reach the main menu, then quit.
3. Reinstall Zenderal in Wabbajack with the **same** download and install locations, and tick **Overwrite installation**. Your downloads are reused, so nothing is downloaded again.
4. Launch the game from Mod Organizer 2.

These are steps 1 and 3 of [Before you install](#readme/before-you-install).

---

## Known issues

Nothing listed yet. The current list lives in the Discord's beta channel and is updated with every release.

---

## Credits

Zenderal stands on the work of a lot of people.

- **SureAI**, for Enderal: Forgotten Stories.
- **The Wabbajack team**, for the tool that makes a list like this possible.
- **Every mod author in the list.** None of this exists without them.

And the people who helped build it:

| Who               | For                                                         |
| ----------------- | ----------------------------------------------------------- |
| AlaxoucheModding  | Sensei, and author of Wunduniik                              |
| Nithog            | Lead on UI, and author of Vel'dun, Norden and Oathvein       |
| WhisperDealer     | Patching, conversions and this website                       |
| shazdeh           | Trait maker. The GOAT himself                                |
