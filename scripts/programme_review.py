"""Reviewed fee and intake evidence; exact keys only, no legacy fee substitution."""
from pathlib import Path
import json
from html import escape
LEDGER=json.loads((Path(__file__).resolve().parents[1]/"programmes/catalogue-review-pilot.json").read_text())
def review(record):
    return LEDGER.get(record["short"],{}).get(record["name"])
def reviewed_fee(record, lang="en"):
    item=review(record)
    return item["fee"][lang] if item else None
def reviewed_intake(record, lang="en"):
    item=review(record)
    return item["intake"][lang] if item else None
def review_card(record, lang="en"):
    item=review(record)
    if not item: return ""
    h=lambda value:escape(str(value),quote=True)
    copy={"en":["Reviewed programme evidence","Exact award reference","Source reviewed","Official programme source","Additional official source","Obtain a current written fee breakdown before paying."],
          "ar":["معلومات البرنامج المراجعة","مرجع الشهادة المحددة","تاريخ مراجعة المصدر","المصدر الرسمي للبرنامج","مصدر رسمي إضافي","اطلب تفاصيل الرسوم الحالية مكتوبة قبل الدفع."],
          "zh":["已核查的课程信息","具体学位参考","来源核查日期","课程官方来源","其他官方来源","付款前请索取最新书面费用明细。"]}[lang]
    links=[f'<a href="{h(item["source"])}" rel="noopener noreferrer">{copy[3]}</a>']+[f'<a href="{h(x)}" rel="noopener noreferrer">{copy[4]}</a>' for x in item["source_links"]]
    estimate=f'<p>{h(item["estimate"][lang])}</p>' if "estimate" in item else ""
    extra="".join(f'<p>{h(item[k][lang])}</p>' for k in ("campus_display","accreditation_display","qualification_check") if k in item)
    scholarship=item.get("scholarship"); sch=(f'<aside class="catalogue-scholarship"><p>{h(scholarship["text"][lang])}</p><p><a href="{h(scholarship["source"])}">{h({"en":"Official scholarship terms","ar":"الشروط الرسمية للمنحة","zh":"官方奖学金条款"}[lang])}</a></p></aside>' if scholarship else "")
    return f'<section class="catalog-note catalogue-review" data-review-state="{h(item["state"])}" data-review-confidence="{h(item["confidence"])}"><h3>{copy[0]}</h3><p>{copy[1]}: <bdi data-original-award="true" lang="en" dir="ltr">{h(item["award"])}</bdi></p><p>{h(item["fee"][lang])}</p><p>{h(item["intake"][lang])}</p>{estimate}{extra}{sch}<p>{copy[2]}: {h(item["reviewed"])}</p><p>{" · ".join(links)}</p><p>{copy[5]}</p></section>'
