# Секретне повідомлення: Telegram Mini App

Бот (`aiogram`) надсилає кнопку, `FastAPI` віддає інтерфейс із `frontend/`.

```
app.py            backend і /health
bot.py            /start і кнопка меню
frontend/         index.html, styles.css, app.js, phrases.js
requirements.txt  .env.example  .gitignore
```

## Запуск

Потрібен Python 3.10 або новіший.

1. У [@BotFather](https://t.me/botfather) виконайте `/newbot` і скопіюйте токен.
2. Встановіть залежності:

        python -m venv .venv
        source .venv/bin/activate      # Windows: .venv\Scripts\activate
        pip install -r requirements.txt
        cp .env.example .env           # Windows: copy .env.example .env

3. Запустіть сервер (термінал 1):

        uvicorn app:app --host 127.0.0.1 --port 8000

4. Отримайте HTTPS-адресу (термінал 2), див. нижче.
5. Впишіть у `.env` значення `BOT_TOKEN` (токен) і `WEBAPP_URL` (HTTPS-адреса).
6. Запустіть бота (термінал 3, з активованим `.venv`): `python bot.py`
7. Надішліть боту `/start`.

## HTTPS-адреса

Telegram на телефоні не відкриє `localhost`.

- Для перевірки: встановіть `cloudflared` і виконайте
  `cloudflared tunnel --url http://localhost:8000`. Скопіюйте видану адресу
  `https://….trycloudflare.com`. Після перезапуску тунелю вона зміниться:
  оновіть `.env` і перезапустіть бота.
- Постійно: сервер із доменом, наприклад з Caddy:
  `caddy reverse-proxy --from love.example.com --to 127.0.0.1:8000`.
  Комп'ютер або сервер має працювати, поки користуються мініаппом.

## Де налаштовується адреса Mini App

Лише `WEBAPP_URL` у `.env`. Бот сам ставить її на кнопку під `/start` і на
кнопку меню. Вручну кнопку меню можна також змінити в BotFather: `/setmenubutton`.

## Змінити фрази

Відредагуйте `frontend/phrases.js` і відкрийте мініапп знову.

## Безпека

Токен читається лише ботом із `.env`; не додавайте цей файл у git.
Сервер не приймає `initData` чи інші дані користувача, тому перевіряти їх нічого.
Якщо додасте такий endpoint, спершу реалізуйте перевірку:
https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app

## Ручна перевірка

- [ ] `/health` повертає `{"status":"ok"}`.
- [ ] `/start` показує кнопку «открыть», вона відкриває мініапп.
- [ ] Видно термінальні рядки, кнопку з замком і підказку.
- [ ] Натискання на кнопку, а також повз неї, запускає анімацію.
- [ ] Серце впізнаване, фрази не обрізані й не накладаються.
- [ ] «Повторить» запускає анімацію знову.
- [ ] Перевірено на вузькому й широкому телефоні (бажано iOS та Android).
- [ ] Зі «зменшенням руху» серце з'являється одразу, а повтор показує анімацію.
