import { Injectable } from '@nestjs/common';
import {
  Command,
  Ctx,
  Help,
  Start,
  Update,
  Action,
  Hears,
  On,
} from 'nestjs-telegraf';
import { Context } from 'telegraf';

@Update()
@Injectable()
export class BotService {
  @Start()
  onStart(@Ctx() ctx: Context) {
    ctx.reply(
      `Assalomu alaykum, ${ctx.message?.from.first_name}! 👋\n\nXush kelibsiz — yordam uchun quyidagi tugmalardan birini tanlang:`,
      {
        reply_markup: {
          keyboard: [
            [{ text: 'Oddiy tugmalar' }, { text: 'Inline tugmalar' }],
            [{ text: 'Kontaktni yuborish', request_contact: true }],
            [{ text: '/help' }],
          ],
          resize_keyboard: true,
        },
      },
    );

    ctx.reply('Yoki bu inline tugmani bosing:', {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Inline tugmalar', callback_data: 'inline_open' }],
        ],
      },
    });
  }

  @Help()
  help(@Ctx() ctx: Context) {
    ctx.reply(
      `Salom! Men quyidagi amallarni bajara olaman:\n\n/start - Boshlash\n/help - Yordam\n/salom - Salomlashish\n/menu - Oddiy tugmalar menyusi\/menu orqali kontakt yuborishingiz mumkin\n/inline - Inline tugmalar namoyishi\n\nIstasangiz, kontakt yuboring yoki tugmalardan birini tanlang.`,
    );
  }

  @Command('salom')
  onSalom(@Ctx() ctx: Context) {
    ctx.reply('Assalomu alaykum! Qalaysiz? 😊');
  }

  @Command('menu')
  onMenu(@Ctx() ctx: Context) {
    ctx.reply(
      'Quyidagi tugmalardan birini tanlang — kerakli amallarni tanlang.',
      {
        reply_markup: {
          keyboard: [
            [{ text: 'Oddiy tugmalar' }, { text: 'Inline tugmalar' }],
            [{ text: 'Kontaktni yuborish', request_contact: true }],
            [{ text: '/help' }],
          ],
          resize_keyboard: true,
        },
      },
    );
  }

  @Command('inline')
  inlineExample(@Ctx() ctx: Context) {
    ctx.reply('Inline tugmalar namoyishi:', {
      reply_markup: {
        inline_keyboard: [
          [
            { text: '👍 Yoqtirdim', callback_data: 'like' },
            { text: '👎 Yoqmadim', callback_data: 'dislike' },
          ],
          [{ text: "ℹ️ Ma'lumot", callback_data: 'info' }],
        ],
      },
    });
  }

  @Action('inline_open')
  async onInlineOpen(@Ctx() ctx: Context) {
    this.inlineExample(ctx);
    try {
      await ctx.answerCbQuery();
    } catch (e) {
      // ignore
    }
  }

  @Action('like')
  async onLike(@Ctx() ctx: Context) {
    try {
      await ctx.answerCbQuery("Rahmat — sizni qo'llab-quvvatladingiz! ");
      // if callback has a message we can edit it, otherwise reply
      if ((ctx as any).callbackQuery?.message) {
        await ctx.editMessageText("Siz 'Yoqtirdim' ni tanladingiz — rahmat!");
      } else {
        await ctx.reply("Siz 'Yoqtirdim' ni tanladingiz — rahmat!");
      }
    } catch (e) {
      // ignore
    }
  }

  @Action('dislike')
  async onDislike(@Ctx() ctx: Context) {
    try {
      await ctx.answerCbQuery('Afsus — fikringiz uchun rahmat.');
      if ((ctx as any).callbackQuery?.message) {
        await ctx.editMessageText(
          "Siz 'Yoqmadim' ni tanladingiz — fikringiz uchun rahmat.",
        );
      } else {
        await ctx.reply(
          "Siz 'Yoqmadim' ni tanladingiz — fikringiz uchun rahmat.",
        );
      }
    } catch (e) {
      // ignore
    }
  }

  @Action('info')
  async onInfo(@Ctx() ctx: Context) {
    try {
      await ctx.answerCbQuery();
      if ((ctx as any).callbackQuery?.message) {
        await ctx.editMessageText(
          "Bu demo bot: inline va oddiy tugmalar namoyishi. /menu yoki /inline yordamida sinab ko'ring.",
        );
      } else {
        await ctx.reply('Bu demo bot: inline va oddiy tugmalar namoyishi.');
      }
    } catch (e) {
      // ignore
    }
  }

  @Hears(/salom|assalom/i)
  onSalomHears(@Ctx() ctx: Context) {
    ctx.reply('Va alaykum assalom! Qanday yordam kerak? ');
  }

  @Hears('Oddiy tugmalar')
  onKeyboardHears(@Ctx() ctx: Context) {
    ctx.reply(
      'Siz "Oddiy tugmalar" ni tanladingiz. /inline orqali inline tugmalarni ham ko\'rishingiz mumkin.',
    );
  }

  @Hears('Inline tugmalar')
  onInlineHears(@Ctx() ctx: Context) {
    // provide same inline view as /inline
    this.inlineExample(ctx);
  }

  @Hears(/help|yordam/i)
  onHelpHears(@Ctx() ctx: Context) {
    this.help(ctx);
  }

  @On('contact')
  onContact(@Ctx() ctx: Context) {
    const contact = (ctx.message as any)?.contact;
    if (!contact) return;
    ctx.reply(
      `Rahmat! Kontakt qabul qilindi:\nIsm: ${contact.first_name} ${contact.last_name ?? ''}\nTelefon: ${contact.phone_number}`,
    );
  }

  @On('message')
  onAnyMessage(@Ctx() ctx: Context) {
    const msg: any = ctx.message as any;

    if (msg?.contact) return;

    const text = msg?.text;
    if (!text) return;
    if (text.startsWith('/')) return;

    // ignore known texts
    const known = ['Oddiy tugmalar', 'Inline tugmalar', 'Kontaktni yuborish'];
    if (!known.includes(text)) {
      ctx.reply(
        "Kechirasiz, tushunmadim. /help buyrug'ini yuboring yoki /menu orqali menyuni oching.",
      );
    }
  }
}
