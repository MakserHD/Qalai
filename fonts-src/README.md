# Qalai Sans

Собственный шрифт приложения Qalai для казахского, русского и английского.

- Основа: [Nunito](https://github.com/googlefonts/nunito), лицензия SIL Open Font License 1.1 (`OFL.txt`). Шрифт переименован и распространяется под той же лицензией.
- Изменения (скрипт `build_qalai_sans.py`, fontTools):
  - **Q** обычная, как в Nunito (вариант с развилкой убран по просьбе Isko 2026-12-08; функция make_Q осталась в скрипте).
  - **Ң ң Қ қ**: казахские «хвостики» заканчиваются круглой каплей.
  - 4 начертания: Regular (500), SemiBold (600), Bold (760), ExtraBold (860).
- В приложении подключены облегчённые woff2 (латиница + кириллица, включая все казахские буквы): `src/assets/fonts/`.

Пересобрать: `pip install fonttools brotli`, скачать `Nunito[wght].ttf` из google/fonts, поправить путь `SRC` в скрипте и запустить `python3 build_qalai_sans.py`.
