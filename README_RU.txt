Небесный перехват 3D — Android-игра

APK меньше 20 МБ. Для загрузки 12 карт высокого разрешения и звуков
подключитесь к интернету при первом запуске и нажмите «Загрузить карты и
звуки» (около 91 МБ). После загрузки ресурсы сохраняются и доступны офлайн.
Без дополнительного пакета можно играть с базовой картой и без звука.

Сборка в Android Studio:
1. Откройте папку NebesnyPerehvatAndroid.
2. Дождитесь Gradle Sync, затем выберите Build > Build APK(s).
3. APK появится в app/build/outputs/apk/debug/app-debug.apk.

В репозитории настроен workflow .github/workflows/build-apk.yml. После
загрузки проекта на GitHub запустите Build Android APK в Actions и скачайте
artifact NebesnyPerehvat-debug. Подробности о включённых ресурсах — в
RESOURCES_RU.txt. Карты и звуки загружаются из каталога resource-pack/
публичного репозитория GitHub.
