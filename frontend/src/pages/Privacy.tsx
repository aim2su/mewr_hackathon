import { useEffect } from "react"
import { Link } from "react-router-dom"
import { FiArrowLeft, FiDroplet } from "react-icons/fi"
import { useI18n } from "../i18n"

const RU = {
  title: "Политика конфиденциальности личного кабинета физических лиц",
  intro: "Настоящая Политика конфиденциальности устанавливает особенности сбора и обработки компанией ДУШАНБЕВОДОКАНАЛ данных физических лиц — пользователей Личного кабинета физических лиц (далее Сервис). Использование Сервиса означает безоговорочное согласие пользователя с настоящей Политикой и указанными в ней условиями обработки его персональной информации. В случае несогласия с этими условиями пользователь должен воздержаться от использования Сервиса.",
  h1: "1. Цели обработки Ваших данных",
  p1: "Время от времени мы можем использовать вашу персональную информацию в следующих целях:",
  b1: ["для отправки важных уведомлений и сообщений;", "для связи с пользователем, в том числе для направления уведомлений, запросов и информации, касающихся использования сервисов, оказания услуг, а также для обработки запросов и заявок от пользователя;", "для отправки вам административных сообщений."],
  p1b: "Мы также можем использовать персональную информацию для внутренних целей, таких как проведения аудита, анализа данных и различных исследований в целях улучшения услуг, предоставляемых нами, и предоставления Вам рекомендаций относительно наших услуг.",
  h2: "2. Виды данных, собираемые компанией ДУШАНБЕВОДОКАНАЛ",
  p2: "Под персональной информацией понимаются данные, которые могут быть использованы для идентификации определённого лица либо связи с ним. От вас может быть запрошено предоставление вашей персональной информации в любой момент, когда вы связываетесь с нами.",
  p2b: "Данные, которые мы собираем и обрабатываем:",
  b2: ["ваш номер лицевого счёта;", "пароль доступа к Сервису;", "адрес электронной почты."],
  h3: "3. Использование, распространение и передача Ваших данных",
  p3: "Организация может собирать, записывать, систематизировать, хранить, модифицировать, комбинировать, группировать, обезличивать, удалять, передавать их исполнителям услуг, необходимых пользователю мобильного приложения, изменять и использовать Ваши данные с другой информацией для обеспечения, управления и развития приложения.",
  h4: "4. Хранение данных",
  p4: "Данные хранятся либо в зависимости от срока, определённого стороной — исполнителем услуг, необходимых пользователю Сервиса, либо на срок, определённый на усмотрение разработчика.",
  h5: "5. Иные обязанности сторон",
  p5: "Вы являетесь ответственным за полноту и достоверность предоставляемых Вами данных. Предоставление Вами части данных в процессе регистрации не освобождает Вас от необходимости предоставить оставшуюся часть данных в дальнейшем.",
  footer: "ДУШАНБЕ ВОДОКАНАЛ"
}

const TG = {
  title: "Сиёсати махфияти кабинети шахсии шахсони воқеӣ",
  intro: "Сиёсати мазкур хусусиятҳои ҷамъоварӣ ва коркарди маълумотҳои шахсони воқеиро аз ҷониби ширкати ДУШАНБЕВОДОКАНАЛ муқаррар мекунад — истифодабарандагони Кабинети шахсии шахсони воқеӣ (минбаъд Хизмат). Истифодаи Хизмат маънои розигии бечунучарои истифодабаранда бо Сиёсати мазкур ва шартҳои дар он зикршудаи коркарди маълумоти шахсии ӯ мебошад. Дар ҳолати розӣ набудан ба ин шартҳо истифодабаранда бояд аз истифодаи Хизмат худдорӣ кунад.",
  h1: "1. Мақсадҳои коркарди маълумотҳои шумо",
  p1: "Гоҳ-гоҳ мо метавонем маълумоти шахсии шуморо барои мақсадҳои зерин истифода барем:",
  b1: ["барои фиристодани огоҳиҳо ва паёмҳои муҳим;", "барои тамос бо истифодабаранда, аз ҷумла барои равон кардани огоҳиҳо, дархостҳо ва маълумот оид ба истифодаи хизматҳо, расонидани хизматрасониҳо, инчунин барои коркарди дархостҳо ва аризаҳо аз истифодабаранда;", "барои фиристодани паёмҳои маъмурӣ."],
  p1b: "Мо инчунин метавонем маълумоти шахсиро барои мақсадҳои дохилӣ, ба монанди гузаронидани аудит, таҳлили маълумот ва тадқиқотҳои гуногун барои беҳтар кардани хизматрасониҳои пешниҳодшаванда ва пешниҳоди тавсияҳо оид ба хизматрасониҳои мо истифода барем.",
  h2: "2. Намудҳои маълумотҳое, ки ширкати ДУШАНБЕВОДОКАНАЛ ҷамъ мекунад",
  p2: "Маълумоти шахсӣ маълумотҳое фаҳмида мешаванд, ки метавонанд барои муайян кардани шахси муайян ё тамос бо ӯ истифода шаванд. Аз шумо дар ҳар лаҳзае, ки бо мо тамос мегиред, метавон пешниҳоди маълумоти шахсӣ талаб карда шавад.",
  p2b: "Маълумотҳое, ки мо ҷамъ ва коркард мекунем:",
  b2: ["рақами ҳисоби шахсии шумо;", "рамзи дастрасӣ ба Хизмат;", "суроғаи почтаи электронӣ."],
  h3: "3. Истифода, паҳнкунӣ ва интиқоли маълумотҳои шумо",
  p3: "Ташкилот метавонад ҷамъоварӣ, сабт, ба низом даровардан, нигоҳдорӣ, тағйир, муттаҳидсозӣ, гурӯҳбандӣ, бешахсият, нест, ба иҷрокунандагони хизматҳо, ки барои истифодабарандаи замимаи мобилӣ заруранд, интиқол диҳад ва маълумотҳои шуморо бо дигар маълумот барои таъмин, идора ва рушди замима истифода барад.",
  h4: "4. Нигоҳдории маълумот",
  p4: "Маълумот ё вобаста ба муҳлате, ки тараф — иҷрокунандаи хизматҳо, барои истифодабарандаи Хизмат заруранд, муайян кардааст, нигоҳ дошта мешаванд, ё ба муҳлате, ки ба ихтиёри таҳиякунанда муайян шудааст.",
  h5: "5. Вазифаҳои дигари тарафҳо",
  p5: "Шумо барои пуррагӣ ва эътимоднокии маълумотҳои пешниҳодшаванда масъул мебошед. Пешниҳоди қисми маълумот дар раванди бақайдгирӣ шуморо аз зарурати пешниҳоди қисми боқимондаи маълумот дар оянда озод намекунад.",
  footer: "ДУШАНБЕ ВОДОКАНАЛ"
}

const EN = {
  title: "Privacy policy of the personal cabinet for individuals",
  intro: "This Privacy Policy sets out how DUSHANBEVODOKANAL collects and processes the data of individuals who use the Personal Cabinet for individuals (the Service). Using the Service means the user unconditionally agrees to this Policy and the processing terms stated herein. If the user does not agree with these terms, they must refrain from using the Service.",
  h1: "1. Purposes of processing your data",
  p1: "From time to time we may use your personal information for the following purposes:",
  b1: ["to send important notices and messages;", "to contact the user, including sending notices, requests and information related to the use of services and service delivery, and to process user requests and applications;", "to send you administrative messages."],
  p1b: "We may also use personal information for internal purposes such as auditing, data analysis and various studies to improve the services we provide and to offer you recommendations about our services.",
  h2: "2. Types of data collected by DUSHANBEVODOKANAL",
  p2: "Personal information means data that can be used to identify a specific person or to contact them. You may be asked to provide your personal information at any time you contact us.",
  p2b: "Data we collect and process:",
  b2: ["your account number;", "your Service access password;", "your email address."],
  h3: "3. Use, distribution and transfer of your data",
  p3: "The organization may collect, record, organize, store, modify, combine, group, anonymize, delete and transfer your data to service providers required by the mobile application user, and may change and use your data together with other information to ensure, manage and develop the application.",
  h4: "4. Data retention",
  p4: "Data is stored either for the period defined by the party providing the services required by the Service user, or for a period determined at the developer's discretion.",
  h5: "5. Other obligations of the parties",
  p5: "You are responsible for the completeness and accuracy of the data you provide. Providing part of the data during registration does not release you from the need to provide the remaining data later.",
  footer: "DUSHANBE VODOKANAL"
}

export const Privacy = () => {
  const { lang } = useI18n()
  const t = lang === "tg" ? TG : lang === "en" ? EN : RU
  const backLabel = lang === "tg" ? "Баргаштан ба вуруд" : lang === "en" ? "Back to sign-in" : "Вернуться ко входу"
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"><FiArrowLeft className="h-4 w-4" />{backLabel}</Link>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white"><FiDroplet className="h-4 w-4" /></span>
        </div>
        <article className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <p className="mb-4 inline-block rounded-xl bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">{t.footer}</p>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t.title}</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-700">{t.intro}</p>
          <section className="mt-6">
            <h2 className="text-base font-extrabold text-slate-900">{t.h1}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.p1}</p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-sm leading-relaxed text-slate-700">{t.b1.map((x, i) => <li key={i}>{x}</li>)}</ul>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{t.p1b}</p>
          </section>
          <section className="mt-6">
            <h2 className="text-base font-extrabold text-slate-900">{t.h2}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.p2}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.p2b}</p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-sm leading-relaxed text-slate-700">{t.b2.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </section>
          <section className="mt-6">
            <h2 className="text-base font-extrabold text-slate-900">{t.h3}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.p3}</p>
          </section>
          <section className="mt-6">
            <h2 className="text-base font-extrabold text-slate-900">{t.h4}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.p4}</p>
          </section>
          <section className="mt-6">
            <h2 className="text-base font-extrabold text-slate-900">{t.h5}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.p5}</p>
          </section>
          <p className="mt-8 border-t border-slate-200 pt-5 text-sm font-extrabold text-slate-900">{t.footer}</p>
        </article>
      </div>
    </div>
  )
}