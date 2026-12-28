Небесный перехват 3D — проект Android WebView

В проект включены три исходных файла из nebesa.zip:
- index.html
- style.css
- game.js

Сборка APK:
1. Установите Android Studio (с Android SDK 35).
2. Откройте папку NebesnyPerehvatAndroid.
3. Дождитесь Gradle Sync.
4. Выберите Build > Build Bundle(s) / APK(s) > Build APK(s).
5. APK появится в app/build/outputs/apk/debug/app-debug.apk.

Важно:
- Для загрузки Three.js игра использует CDN jsDelivr, поэтому при первом запуске нужен интернет.
- JavaScript проверен Node.js на синтаксические ошибки.
- APK в этой среде не собран: здесь нет Android SDK, Gradle и инструментов упаковки APK.
