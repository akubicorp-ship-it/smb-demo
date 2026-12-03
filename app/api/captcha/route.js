import {makeCaptcha,captchaOff} from '../../../lib/captcha';
export const dynamic='force-dynamic';
export async function GET(){
 if(captchaOff())return Response.json({off:1},{headers:{'Cache-Control':'no-store'}});
 return Response.json(makeCaptcha(),{headers:{'Cache-Control':'no-store'}});
}
