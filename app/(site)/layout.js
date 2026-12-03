import Header from '../../components/Header';import Footer from '../../components/Footer';import Chat from '../../components/Chat';
import Analytics from '../../components/Analytics';import EditMode from '../../components/EditMode';
import {get} from '../../lib/db';import {getSite} from '../../lib/siteData';import {me,can} from '../../lib/auth';
export const dynamic='force-dynamic';
export default async function L({children}){
 const [s,site,u]=await Promise.all([get('settings'),getSite(),me()]);
 return <><Header marquee={site.marquee} menu={site.menu} logo={site.logo}/>{children}<Footer/>{s.chatOn!==false&&<Chat greeting={s.chatGreeting}/>}<Analytics ga={s.ga} gtm={s.gtm} pixel={s.pixel}/>{can(u,'publish')&&<EditMode name={u.name}/>}</>}
