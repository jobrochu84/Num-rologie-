#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> 1. Compilation de l'interface Web Boussole (Vite)..."
if command -v bun >/dev/null 2>&1; then
  bun run build
else
  npm run build
fi

echo "==> 2. Synchronisation des ressources vers Android (assets/www)..."
WWW_DIR="$ROOT_DIR/android/app/src/main/assets/www"
rm -rf "$WWW_DIR"
mkdir -p "$WWW_DIR"
cp -R "$ROOT_DIR/dist/." "$WWW_DIR/"
rm -f "$WWW_DIR/sw.js" "$WWW_DIR"/workbox-*.js

KEYSTORE_FILE="$ROOT_DIR/android/boussole-release.jks"
if [ ! -f "$KEYSTORE_FILE" ]; then
  echo "==> 3. Génération de la clé de signature Android Release..."
  keytool -genkeypair \
    -v \
    -keystore "$KEYSTORE_FILE" \
    -alias boussole \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass boussole2026 \
    -keypass boussole2026 \
    -dname "CN=Jonathan Brochu, OU=Boussole, O=Jonathan Brochu, L=Montreal, ST=QC, C=CA"
fi

echo "==> 4. Compilation et signature de l'APK Android Release..."
export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
gradle -p "$ROOT_DIR/android" assembleRelease --no-daemon

APK_SRC="$ROOT_DIR/android/app/build/outputs/apk/release/app-release.apk"
APK_OUT="$ROOT_DIR/Boussole-Jonathan-v1.0.0.apk"
cp "$APK_SRC" "$APK_OUT"

echo "==> APK généré et signé avec succès : $APK_OUT"
ls -lh "$APK_OUT"
