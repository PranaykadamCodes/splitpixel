"use client";

import { useState } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  parseISO,
  addDays,
  addWeeks,
  addYears,
  isBefore,
  isAfter,
  startOfDay
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { CATEGORY_EMOJI } from "@/lib/categories";
import type { Expense } from "@/types";

function getOccurrencesForMonth(expense: Expense, monthStart: Date, monthEnd: Date): Date[] {
  if (!expense.date) return [];
  
  const parsedDate = typeof expense.date === 'string' ? parseISO(expense.date) : (expense.date as unknown as Date);
  const expenseDate = startOfDay(parsedDate);
  const occurrences: Date[] = [];
  
  if (expense.recurrence === "none" || !expense.recurrence) {
    if (isSameMonth(expenseDate, monthStart)) {
      occurrences.push(expenseDate);
    }
    return occurrences;
  }
  
  if (expense.recurrence === "monthly") {
    if (!isAfter(expenseDate, monthEnd)) {
      let temp = expenseDate;
      while (isBefore(temp, monthStart)) {
         temp = addMonths(temp, 1);
      }
      while (!isAfter(temp, monthEnd)) {
         if (isSameMonth(temp, monthStart)) occurrences.push(temp);
         temp = addMonths(temp, 1);
      }
    }
  } else if (expense.recurrence === "yearly") {
      let temp = expenseDate;
      while (isBefore(temp, monthStart)) {
         temp = addYears(temp, 1);
      }
      while (!isAfter(temp, monthEnd)) {
         if (isSameMonth(temp, monthStart)) occurrences.push(temp);
         temp = addYears(temp, 1);
      }
  } else if (expense.recurrence === "weekly") {
      let temp = expenseDate;
      const diffMs = monthStart.getTime() - temp.getTime();
      if (diffMs > 0) {
        const weeksToSkip = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
        temp = addWeeks(temp, weeksToSkip);
      }
      while (!isAfter(temp, monthEnd)) {
         if (isSameMonth(temp, monthStart) && !isBefore(temp, expenseDate)) occurrences.push(temp);
         temp = addWeeks(temp, 1);
      }
  } else if (expense.recurrence === "daily") {
      let temp = isBefore(expenseDate, monthStart) ? monthStart : expenseDate;
      while (!isAfter(temp, monthEnd)) {
         if (isSameMonth(temp, monthStart)) occurrences.push(temp);
         temp = addDays(temp, 1);
      }
  }

  return occurrences;
}

export function ExpenseCalendar({
  expenses,
  paidByName,
}: {
  expenses: Expense[];
  paidByName: Record<string, string>;
}) {
  const [currentDate, setCurrentDate] = useState(startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  const startDayOfWeek = monthStart.getDay();
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const nextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
    setSelectedDate(null);
  };
  const prevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
    setSelectedDate(null);
  };

  const expenseMap = new Map<string, Expense[]>();
  
  expenses.forEach(exp => {
     const dates = getOccurrencesForMonth(exp, monthStart, monthEnd);
     dates.forEach(d => {
       const key = format(d, 'yyyy-MM-dd');
       if (!expenseMap.has(key)) expenseMap.set(key, []);
       expenseMap.get(key)!.push(exp);
     });
  });

  const selectedKey = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null;
  const selectedExpenses = selectedKey ? expenseMap.get(selectedKey) || [] : [];

  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between bg-[var(--pc-bg-elevated)] border-2 border-[var(--pc-border)] pixel-notch-sm p-4">
         <button onClick={prevMonth} className="p-2 border-2 border-[var(--pc-border)] hover:bg-[var(--pc-border)] transition-colors cursor-pointer"><ChevronLeft /></button>
         <h2 className="text-xl font-bold uppercase tracking-widest">{format(currentDate, "MMMM yyyy")}</h2>
         <button onClick={nextMonth} className="p-2 border-2 border-[var(--pc-border)] hover:bg-[var(--pc-border)] transition-colors cursor-pointer"><ChevronRight /></button>
       </div>
       
       <div className="grid grid-cols-7 gap-2">
         {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
           <div key={day} className="text-center text-sm font-bold text-[var(--pc-text-muted)] uppercase p-2">{day}</div>
         ))}
         
         {Array.from({ length: startDayOfWeek }).map((_, i) => (
           <div key={`empty-${i}`} className="p-4" />
         ))}
         
         {daysInMonth.map(day => {
           const key = format(day, 'yyyy-MM-dd');
           const dayExpenses = expenseMap.get(key) || [];
           const isSelected = selectedKey === key;
           const isToday = isSameDay(day, new Date());
           
           return (
             <button
               key={key}
               onClick={() => setSelectedDate(isSelected ? null : day)}
               className={cn(
                 "min-h-[80px] p-2 border-2 text-left flex flex-col gap-1 transition-all relative cursor-pointer outline-none",
                 isSelected ? "border-[var(--pc-cyan)] bg-[var(--pc-cyan)]/10 scale-[1.02] shadow-[4px_4px_0_var(--pc-cyan)] z-10" : "border-[var(--pc-border)] bg-[var(--pc-bg-elevated)] hover:border-[var(--pc-text-dim)] hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--pc-border)]",
                 isToday && !isSelected && "border-[var(--pc-lime)]"
               )}
             >
               <span className={cn("text-sm font-bold font-mono", isToday ? "text-[var(--pc-lime)]" : "")}>
                 {format(day, 'd')}
               </span>
               {dayExpenses.length > 0 && (
                 <div className="flex flex-wrap gap-1 mt-auto">
                   {dayExpenses.slice(0, 3).map((exp, i) => (
                     <span key={`${exp.id}-${i}`} className="text-[10px] px-1 bg-[var(--pc-bg)] border border-[var(--pc-border)]" title={exp.title}>
                       {CATEGORY_EMOJI[exp.category as keyof typeof CATEGORY_EMOJI] ?? "📦"}
                     </span>
                   ))}
                   {dayExpenses.length > 3 && <span className="text-[10px] px-1 font-bold">+{dayExpenses.length - 3}</span>}
                 </div>
               )}
             </button>
           );
         })}
       </div>
       
       {selectedDate && (
         <div className="mt-8 border-2 border-[var(--pc-cyan)] bg-[var(--pc-bg-elevated)] pixel-notch-sm p-4 animate-in slide-in-from-top-4 fade-in duration-200">
           <h3 className="text-lg mb-4 font-bold border-b-2 border-[var(--pc-border)] pb-2 uppercase tracking-wide flex items-center justify-between">
             <span>{format(selectedDate, 'MMM do, yyyy')}</span>
             <span className="text-sm text-[var(--pc-text-dim)] bg-[var(--pc-bg)] px-2 py-1 border border-[var(--pc-border)]">
                {selectedExpenses.length} Expense{selectedExpenses.length !== 1 ? 's' : ''}
             </span>
           </h3>
           {selectedExpenses.length === 0 ? (
             <div className="text-center py-8">
               <p className="text-[var(--pc-text-muted)] font-mono text-sm">No expenses on this day.</p>
             </div>
           ) : (
             <div className="space-y-3">
               {selectedExpenses.map((e, i) => (
                 <div key={`${e.id}-${i}`} className="flex justify-between items-center p-3 border-2 border-[var(--pc-border)] bg-[var(--pc-bg)] hover:border-[var(--pc-cyan)] transition-colors">
                   <div className="flex items-center gap-4">
                      <span className="text-2xl">{CATEGORY_EMOJI[e.category as keyof typeof CATEGORY_EMOJI] ?? "📦"}</span>
                      <div>
                        <p className="font-bold">{e.title}</p>
                        <p className="text-sm text-[var(--pc-text-dim)] flex items-center gap-2">
                           <span>Paid by {paidByName[e.paidBy] ?? "someone"}</span>
                           {e.recurrence !== 'none' && (
                             <span className="text-[10px] bg-[var(--pc-lime)]/20 text-[var(--pc-lime)] px-1 uppercase border border-[var(--pc-lime)]/50">
                               ↻ {e.recurrence}
                             </span>
                           )}
                        </p>
                      </div>
                   </div>
                   <span className="font-bold text-[var(--pc-cyan)]">{formatCurrency(e.amount)}</span>
                 </div>
               ))}
             </div>
           )}
         </div>
       )}
    </div>
  );
}
