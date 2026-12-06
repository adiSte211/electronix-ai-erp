import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/site/LegalPage";
import { BUSINESS } from "@/lib/business";

export const metadata: Metadata = {
  alternates: { canonical: "/policy" },
  title: "מדיניות החנות: משלוחים, החזרות ואחריות",
  description: "תנאי המשלוח, הביטולים, ההחזרות, האחריות והתשלומים של אלקטרוניקס, במקום אחד ובשפה פשוטה.",
};

/** Keep in sync with docs/electronix-faq.md, the document the customer-service agent answers from. */

const link = "font-semibold text-primary underline underline-offset-4 hover:text-primary-hover";

const SECTIONS = [
  ["orders", "הזמנות"],
  ["shipping", "משלוחים ואיסוף"],
  ["returns", "ביטולים והחזרות"],
  ["warranty", "אחריות ותיקונים"],
  ["payments", "מחירים ותשלומים"],
  ["documents", "חשבוניות וקבלות"],
  ["business", "לקוחות עסקיים"],
  ["contact", "שעות פעילות ויצירת קשר"],
] as const;

function Mail({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} dir="ltr" className={link}>
      {address}
    </a>
  );
}

function Phone() {
  return (
    <a href={BUSINESS.phoneHref} dir="ltr" className={link}>
      {BUSINESS.phone}
    </a>
  );
}

export default function PolicyPage() {
  return (
    <LegalPage
      title="מדיניות החנות"
      updated="02/12/2026"
      intro={
        <>
          <p>כל מה שכדאי לדעת לפני ואחרי הקנייה. לא מצאתם תשובה? נשמח לעזור בטלפון או במייל.</p>
          <nav aria-label="תוכן העמוד" className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {SECTIONS.map(([id, title]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-[0.9375rem] font-semibold text-fg-2 transition-colors duration-150 hover:text-primary"
                  >
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </>
      }
    >
      <LegalSection id="orders" title="הזמנות">
        <p>
          באתר משאירים פרטים ובוחרים מוצר, ונציג חוזר אליכם, בדרך כלל עד סוף יום העסקים הבא. אפשר גם להתקשר, לכתוב או להגיע לחנות. השארת פרטים לא
          מחייבת לקנות, והתשלום לא מתבצע באתר.
        </p>
        <p>אפשר לשנות הזמנה כל עוד היא לא יצאה למשלוח. הכינו את מספר ההזמנה, שמתחיל ב-ORD.</p>
      </LegalSection>

      <LegalSection id="shipping" title="משלוחים ואיסוף">
        <ul>
          <li>שליח עד הבית: 39 ₪. בהזמנה מעל 499 ₪ כולל מע״מ: חינם.</li>
          <li>נקודת איסוף או לוקר: 25 ₪.</li>
          <li>איסוף עצמי מהחנות: חינם.</li>
          <li>אקספרס במרכז: 69 ₪, מסירה עד יום העסקים הבא בהזמנה ששולמה עד 14:00.</li>
        </ul>
        <p>זמני אספקה בימי עסקים (א׳–ה׳), מאישור ההזמנה והתשלום:</p>
        <ul>
          <li>גוש דן והמרכז: 1–3 ימים.</li>
          <li>חיפה, ירושלים, באר שבע והערים הגדולות: 2–4 ימים.</li>
          <li>פריפריה ויישובים כפריים: 3–5 ימים.</li>
          <li>אילת ויישובים מבודדים: 4–6 ימים.</li>
        </ul>
        <p>החבילה הגיעה פגועה? דווחו לנו בתוך 48 שעות עם תמונות, ושמרו את האריזה. אין משלוחים לחו״ל, בשישי ובשבת.</p>
      </LegalSection>

      <LegalSection id="returns" title="ביטולים והחזרות">
        <ul>
          <li>לקוח פרטי שהזמין מרחוק יכול לבטל בתוך 14 ימים מקבלת המוצר או מסמך פרטי העסקה, לפי המאוחר מביניהם.</li>
          <li>לאזרחים ותיקים מעל גיל 65, לאנשים עם מוגבלות ולעולים חדשים: עד 4 חודשים, אם העסקה כללה שיחה.</li>
          <li>בביטול בגלל חרטה נגבים 5% ממחיר העסקה או 100 ₪, הנמוך מביניהם, והמשלוח חזרה על חשבון הלקוח.</li>
          <li>המוצר צריך לחזור שלם, באריזה המקורית ועם כל האביזרים.</li>
          <li>מוצר פגום או שונה ממה שהוזמן: החלפה, תיקון או החזר מלא, בלי דמי ביטול ובלי עלות משלוח.</li>
          <li>הזיכוי מתבצע בתוך עד 14 ימי עסקים מאישור ההחזרה, לאמצעי התשלום המקורי.</li>
        </ul>
        <p>לא ניתנים להחזרה בחרטה: אוזניות תוך-אוזן שנפתחו, כרטיסי מתנה ומוצרים שהוזמנו במיוחד עבורכם.</p>
        <p>
          כדי לבטל או להחזיר, פנו ל-
          <Phone /> או ל-
          <Mail address={BUSINESS.supportEmail} /> עם מספר ההזמנה, או בואו לחנות. כתיבה לבוט הטלגרם אינה הודעת ביטול.
        </p>
      </LegalSection>

      <LegalSection id="warranty" title="אחריות ותיקונים">
        <p>כל המוצרים מקוריים וחדשים, עם אחריות יבואן רשמי בישראל מיום הרכישה:</p>
        <ul>
          <li>24 חודשים: אוזניות אלחוטיות עם סינון רעשים, מצלמת אבטחה חכמה לבית.</li>
          <li>12 חודשים: אוזניות ספורט, רמקול נייד, שעון חכם, מטען מהיר, סוללה ניידת.</li>
          <li>6 חודשים: מקלדת אלחוטית.</li>
        </ul>
        <p>
          האחריות מכסה פגמי ייצור ותקלות בשימוש סביר. היא לא מכסה שבר ונזק פיזי, נזק נוזלים (גם במוצרים עמידים למים), בלאי טבעי ותיקון במעבדה לא
          מורשית.
        </p>
        <p>מוצר שהתקלקל בתוך 48 שעות מהקבלה מוחלף בחדש, בכפוף למלאי. תיקון במעבדה אורך לרוב 7–14 ימי עסקים. שמרו את החשבונית כהוכחת קנייה.</p>
        <p>
          <strong>בטיחות:</strong> מוצר שמתחמם מאוד, מעלה עשן או שהסוללה שלו התנפחה, נתקו מהחשמל, אל תטעינו ואל תפתחו אותו, והתקשרו אלינו.
        </p>
      </LegalSection>

      <LegalSection id="payments" title="מחירים ותשלומים">
        <ul>
          <li>המחירים ללקוחות פרטיים כוללים מע״מ של 18%.</li>
          <li>כרטיס אשראי בחנות או בקישור מאובטח מנציג. עד 12 תשלומים ללא ריבית בהזמנה מעל 300 ₪.</li>
          <li>העברה בנקאית או Bit.</li>
          <li>מזומן בחנות בלבד: עד 15,000 ₪ ללקוח פרטי ועד 11,000 ₪ ללקוח עסקי.</li>
          <li>קופון אחד להזמנה, ובדרך כלל לא יחד עם מחיר מבצע.</li>
        </ul>
        <p>לעולם לא נבקש מספר כרטיס מלא, קוד CVV או סיסמה בצ׳אט, בבוט או במייל.</p>
      </LegalSection>

      <LegalSection id="documents" title="חשבוניות וקבלות">
        <p>
          על כל רכישה מופקים מסמכים ממוספרים: חשבונית מס על העסקה וקבלה על התשלום. להעתק, לתיקון פרטים או לחשבונית על שם עסק פנו ל-
          <Mail address={BUSINESS.billingEmail} />.
        </p>
      </LegalSection>

      <LegalSection id="business" title="לקוחות עסקיים">
        <p>
          הצעות מחיר לפני מע״מ בתוקף ל-14 ימים, הנחות כמות מ-5 יחידות מאותו דגם, ותנאי תשלום שוטף+30 בכפוף לאישור. פנו ל-
          <Mail address={BUSINESS.salesEmail} />.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="שעות פעילות ויצירת קשר">
        <ul>
          <li>ימים א׳–ה׳: 9:00–18:00. יום ו׳ וערבי חג: 9:00–13:00. שבת וחגים: סגור.</li>
          <li>{BUSINESS.address}</li>
          <li>
            טלפון: <Phone />
          </li>
          <li>
            שירות לקוחות: <Mail address={BUSINESS.supportEmail} />
          </li>
          <li>
            נציג דיגיטלי בטלגרם, 24/7:{" "}
            <a href={BUSINESS.telegramUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className={link}>
              {BUSINESS.telegramHandle}
            </a>
            <span className="sr-only"> (נפתח בלשונית חדשה)</span>
          </li>
        </ul>
        <p>
          איך אנחנו שומרים על המידע שלכם:{" "}
          <Link href="/privacy" className={link}>
            מדיניות פרטיות
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
