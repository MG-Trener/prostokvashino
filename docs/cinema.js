// A second, optional story. Only completed steps and weekly rewards survive a reload.
const reelData=()=>({reel:0,rideWeek:0,gardenStart:0,seedWeek:0})
const calendarWeek=()=>Math.ceil(state.day/7)
const film=[
 ['Семечко из тетради','Школа','hero2','В 1928 году в Винном родился Иван Леунов. Он стал агрономом и занимался выращиванием овощей.','Герои страны','https://warheroes.ru/hero/hero.asp?Hero_id=14623'],
 ['Рыжая звезда','Улица Новая','horse','В апреле 2025 года в Винном на площадке КСК «Титан» анонсировали конную выставку «Шығыс арғымағы».','YK-news · 10 апреля 2025','https://yk-news.kz/news/v-vko-proydet-konnaya-vystavka-67102'],
 ['Дорога из огней','Клубная и Школьная','lamp','В районном отчёте о дорогах Винного упомянуты Клубная и Школьная. В планах по благоустройству села было и уличное освещение.','Отчёт · стр. 16','https://www.gov.kz/api/v1/public/assets/2024/10/8/f6c802dfb10bdfd83d25265834de4f91_original.15320783.pdf#page=16'],
 ['Солнце на тарелке','Улица Новая','pie','На Масленицу в феврале 2026 года в «Титане» на Новой, 6 анонсировали прогулки в санях, экскурсию по конюшне и блины.','YK-news · 13 февраля 2026','https://yk-news.kz/news/ustkamenogorcev-priglashayut-otprazdnovat-maslenicu-za-gorodom-72586']
]
const script=[
 ['В гараже за зимними колёсами Алиса нашла проектор. В коробке четыре пустые рамки. На крышке карандашом выведено «Покажите мне Винное». Бабушка Лена узнала свой почерк, но про рамки загадочно молчит.','Загляните к школе за пакетиком семян.'],
 ['Внутри тетради по природоведению нашёлся конверт. «Первый кадр должен вырасти», — прочла Алиса. Мур уже греет грядку животом.','Соберите один урожай на семейных грядках. Раз в неделю семена достаются бесплатно.'],
 ['Наталья подняла овощ на вытянутой руке. В объектив попал ещё и Мур, который, по его мнению, всё вырастил. Алиса понесла снимок на школьную выставку.','Отнесите снимок к школе и вставьте его в рамку.'],
 ['На обороте снимка проступил рыжий след. «Подкова!» — решил Михаил. На Новой жеребёнок Звёздочка уже знакомится с фотоаппаратом. Осталось провести его между флажками.','Пройдите маршрут в манеже и соберите обе ленты.'],
 ['На фотографии Звёздочки два светлых пятнышка. Алиса приняла их за звёзды, а Степан разглядел фонари. «С такой подсказкой я и без карты доеду!» — обрадовался он и свернул не туда.','Помогите оформить вечернюю улицу Клубную.'],
 ['Юля видит огонёк с Клубной, Михаил машет с другого конца села. Чтобы снять целую дорожку огней, осталось украсить Школьную.','Выберите, как помочь с фонариками на Школьной.'],
 ['В последний кадр бабушка Лена попросила впустить солнце. Зимой! Наталья достала сковороду. «А если наше солнце будет с хрустящим краешком?»','Соберите три заказа на блины дома.'],
 ['Алексей привёз всех на Новую. «А где четвёртый блин?» — спрашивает Алиса. Мур очень старательно умывает усы.','Передайте угощение и сделайте общий снимок.'],
 ['Бабушка Лена повесила во дворе простыню. На экране появились росток, рыжая грива, фонари и круглый блин. «А почему рамки были пустыми?» — спросила Алиса. «Я хотела хоть раз увидеть родное село твоими глазами». Алиса пододвинула бабушке стул.','Включите проектор во дворе на Рабочей, 5.']
]
const frames=()=>[0,0,0,1,2,2,3,3,4,4][state.reel]
const releaseDay=()=>[1,1,1,8,29,29,85,85,1,1][state.reel]
const filmReady=()=>state.day>=releaseDay()&&(state.reel!==1||state.stats.crop>state.gardenStart)
const step=()=>state.reel===1&&filmReady()?2:state.reel
const venues=[[school[1],school[2]],[0,0],[school[1],school[2]],[-1200.4,130.2],[-979.7,-249],[-675.6,-369.6],[0,0],[-1102.3,31.2],[0,0],[0,0]]
const station=()=>['Школа','Грядки','Школа','Манеж','Клубная','Школьная','Блины','Масленица','Премьера','Кино во дворе'][step()]
const freeSeed=()=>state.reel>=1&&state.seedWeek!==calendarWeek()
const seedCost=()=>[1,freeSeed()?0:1]
function fact(i){
 let [,,,t,source,url]=film[i]
 const link=(u,n)=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+n+' ↗</a>'
 return '<details class="fact"><summary>Из истории Винного</summary><p>'+t+'</p>'+link(url,source)+(i===2?' · '+link('https://ru.dalanews.kz/shqo-glubokoe-audanindagi-ynfraqurilimdiq-jobalarga-8-mlrd-tengeden-astam-qarajat-bolinedi','DalaNews'):'')+'<p>Сюжет вымышлен. Метки на карте условные.</p></details>'
}
function panorama(i){
 return '<div class="cinema">'+icon('slide'+i,410)+'</div>'
}
function reelHUD(){
 const el=$('#cinema')
 el.innerHTML=icon('camera',34)+'<span>Кино во дворе<small>'+(state.reel===9?'Смотреть снова':filmReady()?station()+' · '+frames()+'/4':state.reel===1?'Ждём урожай':'Новый кадр · день '+releaseDay())+'</small></span>'
 el.classList.toggle('waiting',!filmReady())
}
function reelPin(tag){
 $('#cinema').hidden=!!trip
 if(!filmReady()||trip||field||state.reel>=9)return
 let [x,y]=venues[step()]
 if(!x&&!y){x=13;y=6;if(z<4)return}
 tag(x,y,icon('camera',26)+(z>1.1?station():''),'landmark movie','film:visit',z<2?10:Math.min(86,z*6))
}
function reelPanel(){
 const j=step(),i=Math.min(3,frames()),[name,,k]=film[i]
 let bodyText=j===9?'Снимки на месте. Во дворе можно снова устроить показ.':script[j][0]
 let action=j===9?btn('film:show:0','Смотреть фильм','green'):
 j===1?btn('year:beds','На грядки','green'):
 !filmReady()?'<p class="cost">Следующая съёмка с дня '+releaseDay()+'. Снимки сохранятся.</p>':
 btn('film:go','Показать на карте · '+station(),'green')
 show(panorama(j>=8?4:i)+'<div class="cap">Кино во дворе · '+frames()+' из 4 кадров</div>'+
 title(j>=8?'camera':k,j>=8?'Глазами Алисы':name)+
 '<p>'+bodyText+'</p>'+(j<9?'<div class="direction">'+script[j][1]+'</div>':'')+action+
 (frames()?btn('film:show:0','Лента Алисы · '+frames()+'/4'):'')+
 (state.reel>=4?btn('film:race','Снова в манеж'):'')+fact(i)+btn('close','К карте'))
}
function visit(){
 if(!filmReady())return reelPanel()
 const j=step(),i=Math.min(3,frames())
 let task=''
 if(j===0)task=picker('film:take')+btn('film:take','Взять семена бесплатно','green')
 if(j===2||j===7)task=picker('film:take')+btn('film:take',j===2?'Показать урожай':'Угостить всех','green')
 if(j===3)return raceStart()
 if(j===4||j===5)task=lampPrices.map((c,n)=>row('film:light:'+n,n?'people':'wood',n?'Позвать соседей':'Сделать стойки в гараже',amounts(c))).join('')
 if(j===6)return bakeStart()
 if(j===8||j===9)return premiere()
 show(panorama(i)+title(film[i][2],station())+'<p>'+script[j][0]+'</p><div class="direction">'+script[j][1]+'</div>'+task+fact(i)+btn('film:open','К сюжету'))
}
const lampPrices=[[1,0,4],[0,2,0,4]]
const endings=[
 'Алиса приклеила на первую рамку семечко. С тех пор по понедельникам в почтовом ящике ждёт пакетик семян. За первую посадку недели нужен только один заряд сил.',
 'Звёздочка сама нажала носом на спуск. Теперь в манеже каждую неделю новый маршрут с наградой.',
 'Фонари зажглись один за другим. Соседи стали заглядывать по вечерам. Теперь у калитки доступны два обмена в день.',
 'На снимке поместились все, даже Мур. Везём плёнку на Рабочую, 5. Бабушка Лена уже ждёт у проектора.'
]
function advance(choice){
 let j=step(),old=values(),msg
 if(!filmReady())return reelPanel()
 if(j===0){state.gardenStart=state.stats.crop;msg='Взяли в школе семена для первого кадра.'}
 else if(j===2){change([],[0,0,0,2]);msg='Сняли первый кадр для бабушки Лены.'}
 else if(j===3&&choice==='ride'){state.rideWeek=calendarWeek();change([],[0,0,3,2]);msg='Сняли Звёздочку в манеже.'}
 else if((j===4||j===5)&&lampPrices[choice]){
  let c=lampPrices[choice];if(!canPay(c))return shortage(c)
  change(c,[]);msg='Зажгли фонари на улице '+station()+'.'
 }
 else if(j===6&&choice==='bake'){
  if(!canPay(bakeCost()))return shortage(bakeCost())
  change(bakeCost(),[]);msg='Испекли блины для Масленицы.'
 }
 else if(j===7){change([],[0,0,0,6]);msg='Вся семья попала в последний кадр.'}
 else return reelPanel()
 state.reel=j+1;write(msg);goHome()
 if(j===6)return show(title("pie","Блины готовы!") + deltas(old) + btn("film:go","Отвезти угощение на Новую","green"))
 if(j===0)return reelPanel()
 let i=frames()-1
 if(j===4)return show(title('lamp','Первая улица готова!')+deltas(old)+btn('film:go','На Школьную','green'))
 show(panorama(i)+'<div class="cap">Снято · '+frames()+' из 4</div>'+title('camera',film[i][0])+'<p>'+endings[i]+'</p>'+deltas(old)+btn('film:open','Что дальше?','green')+fact(i)+btn('close','Домой'))
}
function premiere(){
 if(state.reel<8)return reelPanel()
 state.reel=9;state.evening=true;write('Включили проектор во дворе. Винное глазами Алисы.');goHome()
 slide(0)
}
function slide(i){
 if(!film[i]||i>=frames())return reelPanel()
 let last=i===frames()-1
 show(panorama(i)+'<div class="cap">Кадр '+(i+1)+' · '+film[i][1]+'</div>'+title(film[i][2],film[i][0])+'<p>'+[
 'Мур спит на тёплой земле. А под его лапой тянется вверх крохотный зелёный росток.',
 'В объективе огромный рыжий нос. В глазу Звёздочки отражается Алиса с фотоаппаратом.',
 'Один огонёк, второй, третий. С высоты наша улица похожа на нитку бус, которую носит бабушка Лена.',
 'Блин заслонил солнце. Алексей смеётся, Наталья поднимает сковороду повыше. Усы Мура блестят от масла.'
 ][i]+'</p>'+fact(i)+btn(last?'film:open':'film:show:'+(i+1),last?'К проектору':'Следующий кадр','green')+btn('close','К карте'))
}
function filmAction(a){
 const [,cmd,id]=a.split(':'),n=Number(id)
 if(cmd==='go'){
  if(!filmReady()||step()===9)return reelPanel()
  const [x,y]=venues[step()];dlg.close();plan=false;showMode();if(compact)fold(true)
  focusAt(x,y,x?5.2:startZoom());toast('Нажмите на синюю метку с проектором')
 }else if(cmd==='take')advance()
 else if(cmd==='light')advance(n)
 else if(cmd==='visit')visit()
 else if(cmd==='race')raceStart()
 else if(cmd==='move')ride(n)
 else if(cmd==='bake')fillPancake(n)
 else if(cmd==='show')slide(n)
 else if(cmd==='trade')trade(n)
 else if(cmd==='market')market()
 else reelPanel()
}
