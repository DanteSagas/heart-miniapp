import asyncio
import logging
import os

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    MenuButtonWebApp,
    Message,
    WebAppInfo,
)
from dotenv import load_dotenv

load_dotenv()
dp = Dispatcher()


# web_app-кнопки під повідомленням працюють лише в приватних чатах
@dp.message(CommandStart(), F.chat.type == "private")
async def start(message: Message, webapp_url: str) -> None:
    keyboard = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text="открыть", web_app=WebAppInfo(url=webapp_url))
    ]])
    await message.answer("кое-что важное 🤍", reply_markup=keyboard)


async def main() -> None:
    token = os.getenv("BOT_TOKEN", "").strip()
    url = os.getenv("WEBAPP_URL", "").strip()
    if not token or not url.startswith("https://"):
        raise SystemExit("Заповніть BOT_TOKEN і WEBAPP_URL (https://...) у файлі .env")

    async with Bot(token) as bot:
        await bot.set_chat_menu_button(
            menu_button=MenuButtonWebApp(text="Открыть", web_app=WebAppInfo(url=url))
        )
        await dp.start_polling(bot, webapp_url=url)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(main())
