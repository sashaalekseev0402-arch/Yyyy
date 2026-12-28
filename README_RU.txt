Небесный перехват 3D — автономная Android-игра

Игра работает офлайн: Three.js, интерфейс, карты и звуки входят в приложение.
В ангаре доступны 12 полей боя. В бою управляйте самолётом виртуальным
джойстиком, включайте форсаж и используйте пушку и ракеты.

Сборка в Android Studio:
1. Откройте папку NebesnyPerehvatAndroid.
2. Дождитесь Gradle Sync, затем выберите Build > Build APK(s).
3. APK появится в app/build/outputs/apk/debug/app-debug.apk.

В репозитории настроен workflow .github/workflows/build-apk.yml. После
загрузки проекта на GitHub запустите Build Android APK в Actions и скачайте
artifact NebesnyPerehvat-debug. Подробности о включённых ресурсах — в
RESOURCES_RU.txt.
