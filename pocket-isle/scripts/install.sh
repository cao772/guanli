#!/usr/bin/env bash
# Use this computer's Gradle debug keystore for subsequent in-place upgrades.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -z "${ANDROID_HOME:-}" ]]; then
  for sdk in "${ANDROID_SDK_ROOT:-}" "$HOME/Library/Android/sdk" "$HOME/Android/Sdk"; do
    if [[ -n "$sdk" && -d "$sdk/platform-tools" ]]; then
      export ANDROID_HOME="$sdk"
      break
    fi
  done
fi
if [[ -z "${JAVA_HOME:-}" && -d "/Applications/Android Studio.app/Contents/jbr/Contents/Home" ]]; then
  export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
fi
adb_bin="${ANDROID_HOME:-}/platform-tools/adb"
if [[ ! -x "$adb_bin" ]]; then adb_bin="$(command -v adb || true)"; fi
if [[ -z "$adb_bin" ]]; then
  echo '请安装 Android SDK Platform-Tools 并配置 ANDROID_HOME。' >&2
  exit 1
fi

serial="${1:-${ANDROID_SERIAL:-}}"
if [[ -z "$serial" ]]; then
  devices="$("$adb_bin" devices | awk '$2 == "device" {print $1}')"
  count="$(echo "$devices" | awk 'NF{n++} END{print n+0}')"
  if [[ "$count" != 1 ]]; then
    echo '请连接一台已授权 USB 调试的手机，或在脚本后指定目标设备序列号。' >&2
    "$adb_bin" devices -l
    exit 1
  fi
  serial="$devices"
fi
device=("$adb_bin" -s "$serial")
[[ "$("${device[@]}" get-state)" == device ]] || { echo '手机尚未授权或已离线。' >&2; exit 1; }
api="$("${device[@]}" shell getprop ro.build.version.sdk | tr -d '\r')"
[[ "$api" =~ ^[0-9]+$ && "$api" -ge 26 ]] || { echo '需要 Android 8.0 或以上。' >&2; exit 1; }

bash gradlew :app:assembleDebug
if ! "${device[@]}" install -r app/build/outputs/apk/debug/app-debug.apk; then
  echo '安装未完成。请检查上方提示。若签名不一致，请找回原签名环境，不要直接卸载。' >&2
  exit 1
fi
"${device[@]}" shell am start -W -n com.qiyu.isle/.MainActivity
echo '已发出打开栖屿的请求。默认桌面保持原状。'
