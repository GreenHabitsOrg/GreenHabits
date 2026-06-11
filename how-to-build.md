# How to Build GreenHabits (Android, Local)

This guide covers building an **Android APK locally** with EAS (`eas build --local`) on
both **Linux** (incl. WSL2) and **Windows**. Local builds run `./gradlew` on your own
machine, so you must install the Android toolchain yourself.

> **Don't need a local build?** The simplest path is a cloud build — Expo's servers
> already have the full toolchain and your signing credentials:
> ```bash
> eas build --platform android --profile preview
> ```
> Use the steps below only if you specifically need `--local`.

---

## Toolchain requirements (Expo SDK 54 / React Native 0.81)

| Component | Version |
|-----------|---------|
| Node.js | 20.x LTS (or the version in `.nvmrc` if present) |
| JDK | **17** (required — newer/older JDKs fail the Gradle build) |
| Android SDK Platform | `android-35` |
| Android Build-Tools | `35.0.0` |
| Android NDK | `27.1.12297006` |
| EAS CLI | `npm i -g eas-cli` (or use `npx eas-cli`) |

Two environment variables must be set and on your `PATH`:

- `JAVA_HOME` → your JDK 17 install
- `ANDROID_HOME` → your Android SDK install

---

## Linux / WSL2 (Ubuntu/Debian)

### 1. Install JDK 17
```bash
sudo apt update && sudo apt install -y openjdk-17-jdk unzip
```

### 2. Install the Android command-line tools
```bash
mkdir -p ~/Android/Sdk/cmdline-tools && cd /tmp
curl -O https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
unzip -q commandlinetools-linux-11076708_latest.zip -d ~/Android/Sdk/cmdline-tools
mv ~/Android/Sdk/cmdline-tools/cmdline-tools ~/Android/Sdk/cmdline-tools/latest
```

### 3. Persist the environment variables
Append to `~/.bashrc` (or `~/.zshrc`), then reload:
```bash
cat >> ~/.bashrc <<'EOF'
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH
EOF
source ~/.bashrc
```

### 4. Install SDK packages and accept licenses
```bash
yes | sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-35" "build-tools;35.0.0" "ndk;27.1.12297006"
```

### 5. Build
```bash
cd /path/to/GreenHabits
eas build --platform android --profile preview --local
```

The resulting `.apk` is written to the project root when the build finishes.

---

## Windows (PowerShell)

> WSL2 (the Linux section above) is the smoother option on Windows. If you build
> natively on Windows, use **PowerShell** and run it **as your normal user** (admin not
> required for these steps).

### 1. Install JDK 17
Use a package manager (recommended) or the manual installer.

**With winget:**
```powershell
winget install --id EclipseAdoptium.Temurin.17.JDK
```
This installs to something like `C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot\`.

### 2. Install the Android command-line tools
1. Download **commandlinetools-win-…_latest.zip** from
   <https://developer.android.com/studio#command-line-tools-only>.
2. Extract so the path becomes:
   ```
   C:\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat
   ```
   (The zip contains a `cmdline-tools` folder — rename it to `latest` and place it under
   `C:\Android\Sdk\cmdline-tools\`.)

### 3. Set the environment variables
Set them persistently (User scope), then **open a new terminal** so they take effect:
```powershell
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-17.0.0-hotspot", "User")
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Android\Sdk", "User")

# Append the tool dirs to your User PATH
$old = [Environment]::GetEnvironmentVariable("Path", "User")
$add = "C:\Program Files\Eclipse Adoptium\jdk-17.0.0-hotspot\bin;C:\Android\Sdk\cmdline-tools\latest\bin;C:\Android\Sdk\platform-tools"
[Environment]::SetEnvironmentVariable("Path", "$old;$add", "User")
```
> Adjust the `jdk-17.0.0-hotspot` folder name to match what was actually installed.

### 4. Install SDK packages and accept licenses
In a **new** PowerShell window:
```powershell
sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-35" "build-tools;35.0.0" "ndk;27.1.12297006"
```

### 5. Build
```powershell
cd C:\path\to\GreenHabits
eas build --platform android --profile preview --local
```

---

## Build profiles (`eas.json`)

| Profile | Output | Notes |
|---------|--------|-------|
| `preview` | **APK** | Installable directly on a device — use this for local testing |
| `production` | **AAB** | App Bundle for the Play Store (not directly installable) |
| `development` | dev client APK | For use with the Expo dev client |

> Always pass `--profile preview` for a directly installable APK. Running
> `eas build --platform android --local` **without** `--profile` defaults to
> `production`, which produces an `.aab`.

---

## Troubleshooting

**`JAVA_HOME is not set and no 'java' command could be found in your PATH`**
JDK 17 isn't installed or the env vars didn't load. Open a **new** terminal and verify:
```bash
java -version        # should report 17.x
echo $JAVA_HOME      # Linux/WSL
echo %JAVA_HOME%     # Windows cmd
echo $env:JAVA_HOME  # Windows PowerShell
```

**`Failed to install the following Android SDK packages … licences not accepted`**
Re-run the license acceptance step:
```bash
yes | sdkmanager --licenses      # Linux
sdkmanager --licenses            # Windows (answer 'y' to each)
```

**`SDK location not found` / `ANDROID_HOME` errors**
`ANDROID_HOME` is unset or points at the wrong folder. It must contain `platform-tools/`
and `cmdline-tools/latest/`.

**Build is extremely slow or runs out of memory (first build)**
The first Gradle build downloads several GB and compiles the NDK — this is normal. On
WSL2, building inside the Linux filesystem (`~/...`) is much faster than under `/mnt/c`.

**Want to start clean**
Add `--clear-cache` to force EAS to re-run prebuild and regenerate native assets
(useful after changing app icons or `app.json`):
```bash
eas build --platform android --profile preview --local --clear-cache
```
