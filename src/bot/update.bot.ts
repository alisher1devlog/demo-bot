import { Ctx, Hears, On, Start, Update } from 'nestjs-telegraf';
import { Context } from 'telegraf';

@Update()
export class BotUpdate {
  @Start()
  onStart(@Ctx() ctx: Context) {
    console.log(ctx);
    ctx.reply(`You are welcome!`);
    return
  }

//   @On('text')
//   onText(@Ctx() ctx: Context){
//     console.log(ctx)
//     ctx.reply(`Nima gaplar`)
//   }

@Hears('info')
}
