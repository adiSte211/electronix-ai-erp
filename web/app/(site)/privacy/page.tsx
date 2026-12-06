import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/site/LegalPage";
import { BUSINESS } from "@/lib/business";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "מדיניות פרטיות",
  description: "מדיניות הפרטיות של אלקטרוניקס: איזה מידע נאסף, למה, מי מעבד אותו, כמה זמן הוא נשמר ומה הזכויות שלכם.",
};

const link = "font-semibold text-primary underline underline-offset-4 hover:text-primary-hover";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="מדיניות פרטיות"
      updated="02/12/2026"
      intro={
        <p>
          כאן מוסבר איזה מידע {BUSINESS.legalName} אוספת באתר, בטלפון, במייל ובבוט הטלגרם, למה אנחנו צריכים אותו, מי מעבד אותו עבורנו ומה הזכויות
          שלכם.
        </p>
      }
    >
      <LegalSection id="collected" title="איזה מידע אנחנו אוספים">
        <ul>
          <li>
            <strong>בטופס השארת פרטים:</strong> שם מלא, טלפון נייד, כתובת מייל והמוצר שמעניין אתכם. נשמרים גם מועד האישור של מדיניות הפרטיות, גרסת
            המדיניות, והאם הסכמתם לקבל דיוור.
          </li>
          <li>
            <strong>כשאתם קונים:</strong> פרטי קשר, עיר, שם עסק אם יש, פרטי ההזמנה, וחשבוניות וקבלות.
          </li>
          <li>
            <strong>כשאתם כותבים לנו במייל:</strong> כתובת המייל ותוכן ההודעה.
          </li>
          <li>
            <strong>בבוט הטלגרם:</strong> תוכן ההודעות ומזהה השיחה בטלגרם, כדי שהבוט יוכל לענות.
          </li>
          <li>
            <strong>באתר:</strong> כתובת ה-IP משמשת לזמן קצר להגנה מפני שליחות אוטומטיות של הטופס, ולא נשמרת עם הפרטים שלכם.
          </li>
        </ul>
        <p>
          אין חובה חוקית למסור לנו את המידע. בלי השדות המסומנים כחובה לא נוכל לחזור אליכם. האתר לא מבקש ולא שומר פרטי כרטיס אשראי.
        </p>
      </LegalSection>

      <LegalSection id="why" title="למה אנחנו משתמשים במידע">
        <ul>
          <li>כדי לחזור אליכם לגבי המוצר שבחרתם ולענות על שאלות.</li>
          <li>כדי לטפל בהזמנה, במשלוח, בהחזרות ובאחריות.</li>
          <li>כדי להפיק מסמכים חשבונאיים ולשמור אותם.</li>
          <li>כדי לשלוח מיילים על מוצרים ומבצעים, רק אם סימנתם את תיבת ההסכמה לדיוור.</li>
        </ul>
        <p>איננו מוכרים מידע אישי.</p>
      </LegalSection>

      <LegalSection id="marketing" title="דיוור והסרה">
        <p>
          ההסכמה לדיוור נפרדת מההסכמה למדיניות הפרטיות, והיא לא תנאי לקבלת שירות. כותרת של מייל פרסומי מתחילה במילה ״פרסומת״. כדי להפסיק לקבל
          מיילים כאלה, השיבו למייל במילה ״הסר״.
        </p>
      </LegalSection>

      <LegalSection id="ai" title="שימוש בבינה מלאכותית">
        <p>
          חלק מהפעולות שלנו נעשות בעזרת מערכת אוטומטית עם בינה מלאכותית: בוט שירות הלקוחות מנסח תשובות, ומיילים פרסומיים נכתבים לפי השם והמוצר
          שציינתם. התשובות של הבוט עלולות להיות לא מדויקות, ותמיד אפשר לפנות לנציג אנושי. אל תשלחו לבוט פרטי אשראי, סיסמאות, מספר תעודת זהות או
          מידע רפואי.
        </p>
      </LegalSection>

      <LegalSection id="processors" title="מי מעבד את המידע עבורנו">
        <p>אנחנו משתמשים בשירותים חיצוניים, שחלקם פועלים בשרתים מחוץ לישראל:</p>
        <ul>
          <li>
            <strong>Airtable:</strong> שמירת לידים, לקוחות, הזמנות וחשבוניות.
          </li>
          <li>
            <strong>n8n:</strong> הפעלת התהליכים האוטומטיים בין השירותים.
          </li>
          <li>
            <strong>Google:</strong> שליחה וקבלה של מיילים (Gmail) ושמירת מסמכים (Drive).
          </li>
          <li>
            <strong>OpenAI:</strong> ניסוח תשובות ומיילים.
          </li>
          <li>
            <strong>Telegram:</strong> השיחה עם הבוט.
          </li>
        </ul>
        <p>מידע נמסר גם לחברת השילוח לצורך מסירת ההזמנה, ולרשויות כשהחוק מחייב זאת.</p>
      </LegalSection>

      <LegalSection id="retention" title="כמה זמן המידע נשמר">
        <p>
          פרטי פנייה נשמרים כל עוד הם נחוצים לטיפול בה או עד שתבקשו למחוק אותם. פרטי הזמנות נשמרים לאורך תקופת האחריות. חשבוניות וקבלות נשמרות 7
          שנים, ולכן לא נוכל למחוק אותן קודם לכן.
        </p>
      </LegalSection>

      <LegalSection id="security" title="איך אנחנו שומרים על המידע">
        <p>
          הגישה למערכת הניהול מוגנת בשם משתמש ובסיסמה. הדפדפן שלכם לא מתחבר ישירות למאגר הנתונים: כל פנייה עוברת דרך השרת שלנו ונבדקת בו. אין
          מערכת שחסינה לחלוטין, ולכן אנחנו אוספים רק את מה שצריך.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="עוגיות ואחסון בדפדפן">
        <p>
          האתר משתמש רק בעוגייה חיונית אחת, להתחברות של מנהל האתר. העדפות הנגישות ואישור הודעת העוגיות נשמרים בדפדפן שלכם בלבד. אין באתר עוגיות
          פרסום, פיקסלים או כלי ניתוח תנועה.
        </p>
      </LegalSection>

      <LegalSection id="rights" title="הזכויות שלכם">
        <p>
          אפשר לבקש לעיין במידע שנשמר עליכם, לתקן אותו, למחוק אותו או לבטל את ההסכמה לדיוור. שלחו בקשה ל-
          <a href={`mailto:${BUSINESS.supportEmail}`} dir="ltr" className={link}>
            {BUSINESS.supportEmail}
          </a>{" "}
          מכתובת המייל שמסרתם לנו, ואנחנו עשויים לבקש פרט נוסף כדי לוודא שהבקשה הגיעה מכם.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="יצירת קשר">
        <p>
          {BUSINESS.legalName}, ח.פ. / ע.מ. <span className="tabular">{BUSINESS.taxId}</span>
          <br />
          {BUSINESS.address}
          <br />
          טלפון:{" "}
          <a href={BUSINESS.phoneHref} dir="ltr" className={link}>
            {BUSINESS.phone}
          </a>
          <br />
          מייל:{" "}
          <a href={`mailto:${BUSINESS.supportEmail}`} dir="ltr" className={link}>
            {BUSINESS.supportEmail}
          </a>
        </p>
        <p>
          לתנאי משלוחים, החזרות, אחריות ותשלומים ראו את{" "}
          <Link href="/policy" className={link}>
            מדיניות החנות
          </Link>
          .
        </p>
        <p>אם נשנה את המדיניות, נעדכן את העמוד הזה ואת תאריך העדכון שבראשו.</p>
      </LegalSection>
    </LegalPage>
  );
}
