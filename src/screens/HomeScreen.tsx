import {
  Star,
  ArrowUpRight,
  ArrowDownLeft,
  ChartNoAxesColumn,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import {
  type Transaction,
  type Obligation,
  filterTransactions,
  money,
  persianNumber,
  report,
} from "../lib/domain";
import type { TransactionEditorInitial } from "../components/TransactionEditor";
import { Section, Empty, TransactionList } from "../components/JournalPieces";
import { ObligationRow } from "../components/Obligations";
import { ExpenseCurve } from "../components/ExpenseCurve";
import type { Tab } from "./types";
export function HomeScreen({
  monthly,
  selectedRange,
  summary,
  rows,
  obligations,
  frequent,
  changeMonth,
  setEditor,
  setTab,
  setObEditor,
}: {
  monthly: Transaction[];
  selectedRange: [string, string];
  summary: ReturnType<typeof report>;
  rows: Transaction[];
  obligations: Obligation[];
  frequent: Transaction[];
  changeMonth: (delta: number) => void;
  setEditor: (
    value: TransactionEditorInitial,
    opener: HTMLButtonElement,
  ) => void;
  setTab: (value: Tab) => void;
  setObEditor: (value: Obligation) => void;
}) {
  return (
    <>
      <div className="overview">
        <div className="month-row">
          <button onClick={() => changeMonth(-1)} aria-label="ماه قبل">
            <ChevronRight size={18} />
          </button>
          <span>
            {new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
              month: "long",
              year: "numeric",
            }).format(new Date(`${selectedRange[0]}T12:00:00`))}
          </span>
          <button onClick={() => changeMonth(1)} aria-label="ماه بعد">
            <ChevronLeft size={18} />
          </button>
        </div>
        <section className="hero" key={selectedRange[0]}>
          <div>
            <span>هزینه‌های ثبت‌شده این ماه</span> ·{" "}
            {persianNumber(summary.count)} تراکنش
          </div>
          <strong aria-live="polite">
            {persianNumber(summary.expense)} <small>تومان</small>
          </strong>
          <ExpenseCurve monthly={monthly} range={selectedRange} />
        </section>
      </div>
      <div className="home-sheet">
        <div className="quick">
          <button
            onClick={(event) =>
              setEditor({ kind: "expense" }, event.currentTarget)
            }
          >
            <span>
              <ArrowUpRight />
            </span>
            ثبت هزینه
          </button>
          <button
            aria-label="+ ثبت درآمد"
            onClick={(event) =>
              setEditor({ kind: "income" }, event.currentTarget)
            }
          >
            <span>
              <ArrowDownLeft />
            </span>
            ثبت درآمد
          </button>
          <button
            aria-label="دیدن گزارش‌ها ←"
            onClick={() => setTab("reports")}
          >
            <span>
              <ChartNoAxesColumn />
            </span>
            گزارش‌ها
          </button>
        </div>
        <Section
          title="تراکنش‌های اخیر"
          action={() => setTab("transactions")}
        />
        {rows.length ? (
          <TransactionList
            items={filterTransactions(rows, {}).slice(0, 5)}
            onSelect={(row, opener) =>
              setEditor({ kind: row.kind, row }, opener)
            }
          />
        ) : (
          <Empty
            title="هنوز تراکنشی ندارید"
            hint="اولین هزینه را ثبت کنید تا دفترتان شکل بگیرد."
          />
        )}
        {frequent.length > 0 && (
          <>
            <Section title="تراکنش‌های پرتکرار" />
            <div className="chips">
              {frequent.map((f) => (
                <button
                  key={f.id}
                  onClick={(event) =>
                    setEditor(
                      { kind: f.kind, duplicateOf: f },
                      event.currentTarget,
                    )
                  }
                  aria-label={`ثبت دوباره ${f.categoryName}، ${money(f.amountTomans)}`}
                >
                  <Star size={15} fill="currentColor" /> {f.categoryEmoji}{" "}
                  {f.categoryName} · {money(f.amountTomans)}
                </button>
              ))}
            </div>
          </>
        )}
        <Section title="تعهدات پیش رو" action={() => setTab("obligations")} />
        {obligations
          .filter((o) => o.status === "pending")
          .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
          .slice(0, 2)
          .map((o) => (
            <ObligationRow key={o.id} item={o} onClick={() => setObEditor(o)} />
          ))}
        {!obligations.length && <p className="muted">تعهدی ثبت نشده است.</p>}
      </div>
    </>
  );
}
