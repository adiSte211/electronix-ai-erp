import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/site/LegalPage";
import { BUSINESS } from "@/lib/business";

export const metadata: Metadata = {
  alternates: { canonical: "/accessibility" },
  title: "הצהרת נגישות",
  description: "הצהרת הנגישות של אתר אלקטרוניקס: רמת ההתאמה, התאמות שבוצעו, מגבלות ידועות ופרטי רכז/ת הנגישות.",
};

export default function AccessibilityPage() {
  return (
    <LegalPage
      title="הצהרת נגישות"
      updated="02/12/2026"
      intro={
        <p>
          אלקטרוניקס רואה חשיבות רבה במתן שירות שוויוני ונגיש לכל הלקוחות, ובהם אנשים עם מוגבלות. השקענו מאמצים כדי שהאתר יהיה נוח וזמין לשימוש
          לכל אחת ואחד, בהתאם לחוק שוויון זכויות לאנשים עם מוגבלות, התשנ״ח-1998, ולתקנות שהותקנו מכוחו.
        </p>
      }
    >
      <LegalSection id="level" title="רמת הנגישות באתר">
        <p>
          האתר הותאם לדרישות התקן הישראלי ת״י 5568 (המבוסס על הנחיות WCAG 2.0) ברמה AA, ונבנה לפי הנחיות WCAG 2.2 ברמה AA ככל הניתן.
          האתר נבדק כך: בדיקה בדפדפן מבוסס Chromium ברוחב של טלפון, טאבלט ומחשב, בבדיקה אוטומטית לפי WCAG (axe) ובשימוש במקלדת בלבד. עוד לא נבדק עם קורא מסך.
        </p>
      </LegalSection>

      <LegalSection id="done" title="מה עשינו כדי להנגיש את האתר">
        <ul>
          <li>האתר בנוי בעברית, בכיווניות מימין לשמאל, עם מבנה כותרות היררכי וסימון אזורים (כותרת, ניווט, תוכן, כותרת תחתונה).</li>
          <li>ניווט מלא במקלדת, עם סימון פוקוס בולט וקישור ״דלג לתוכן הראשי״ בתחילת כל עמוד.</li>
          <li>ניגודיות צבעים של 4.5:1 לפחות לטקסט, ו-3:1 לפחות לרכיבי ממשק.</li>
          <li>לכל שדה בטופס יש תווית גלויה. הודעות שגיאה מוצגות בטקסט ליד השדה ומוקראות בקוראי מסך, ולא רק בצבע.</li>
          <li>האתר מותאם לתצוגה בטלפון נייד, בטאבלט ובמחשב, ותומך בהגדלת טקסט עד 200% בלי לאבד תוכן.</li>
          <li>האנימציות קצרות ועדינות, ונעצרות אוטומטית כשבמערכת ההפעלה מוגדרת ״הפחתת תנועה״.</li>
          <li>תמונות ואיורים שמעבירים מידע מלווים בטקסט חלופי; איורים קישוטיים מוסתרים מקוראי מסך.</li>
        </ul>
      </LegalSection>

      <LegalSection id="toolbar" title="תפריט הנגישות">
        <p>
          בפינה הימנית התחתונה של כל עמוד יש כפתור שפותח את תפריט הנגישות (אפשר לפתוח אותו גם בקיצור המקלדת Alt+A). בתפריט אפשר:
        </p>
        <ul>
          <li>להגדיל את הטקסט (ארבע רמות).</li>
          <li>להפעיל ניגודיות גבוהה.</li>
          <li>להדגיש קישורים.</li>
          <li>לעבור לגופן קריא.</li>
          <li>לעצור אנימציות.</li>
          <li>לאפס את כל ההגדרות.</li>
        </ul>
        <p>
          הבחירות נשמרות בדפדפן שלכם בלבד. תפריט הנגישות הוא כלי עזר נוסף; הוא לא מחליף את התאמות הנגישות שבוצעו בקוד האתר עצמו.
        </p>
      </LegalSection>

      <LegalSection id="limits" title="מגבלות נגישות ידועות">
        <ul>
          <li>
            מסמכי חשבונית וקבלה שמופקים במערכת נשמרים כקובצי HTML ב-Google Drive. הנגשת הצפייה בהם תלויה גם בשירות של Google, שאינו בשליטתנו.
          </li>
          <li>בוט שירות הלקוחות פועל ב-Telegram, שירות של צד שלישי. נגישות הממשק שלו באחריות Telegram.</li>
          <li>האתר עדיין לא נבדק עם קורא מסך (כגון NVDA או VoiceOver). אנחנו מתכננים לבצע בדיקה כזו, ואם תיתקלו בקושי, נשמח שתעדכנו אותנו.</li>
        </ul>
      </LegalSection>

      <LegalSection id="contact" title="פנייה בנושא נגישות">
        <p>
          נתקלתם בבעיית נגישות באתר, או שיש לכם הצעה לשיפור? נשמח לשמוע. כדי שנוכל לטפל בפנייה, כתבו לנו את כתובת העמוד, תיאור הבעיה,
          ואיזה דפדפן וטכנולוגיה מסייעת אתם משתמשים (אם יש).
        </p>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 rounded-lg border border-line bg-surface p-5">
          <dt className="font-semibold text-fg">רכז/ת הנגישות</dt>
          <dd className="min-w-0 break-words">נועם ברק</dd>
          <dt className="font-semibold text-fg">טלפון</dt>
          <dd className="min-w-0 break-words">
            <a href={BUSINESS.phoneHref} dir="ltr" className="tabular text-primary underline underline-offset-4 hover:text-primary-hover">
              {BUSINESS.phone}
            </a>
          </dd>
          <dt className="font-semibold text-fg">דוא״ל</dt>
          <dd className="min-w-0 break-words">
            <a href={`mailto:${BUSINESS.supportEmail}`} className="text-primary underline underline-offset-4 hover:text-primary-hover">
              {BUSINESS.supportEmail}
            </a>
          </dd>
          <dt className="font-semibold text-fg">כתובת למשלוח דואר</dt>
          <dd className="min-w-0 break-words">{BUSINESS.address}</dd>
        </dl>
        <p>נשיב לכל פנייה בתוך 5 ימי עבודה.</p>
      </LegalSection>

      <LegalSection id="dates" title="תאריכים">
        <ul>
          <li>
            תאריך בדיקת הנגישות האחרונה: <time className="tabular">02/12/2026</time>
          </li>
          <li>
            תאריך עדכון ההצהרה: <time className="tabular">02/12/2026</time>
          </li>
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
