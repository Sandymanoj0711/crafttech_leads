from io import BytesIO
from typing import Any

from openpyxl import Workbook
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas


def generate_xlsx(rows: list[dict[str, Any]], headers: list[str]) -> BytesIO:
    wb = Workbook()
    ws = wb.active
    ws.title = "CraftLeads"
    ws.append(headers)
    for row in rows:
        ws.append([row.get(h, "") for h in headers])
    buf = BytesIO()
    wb.save(buf)
    buf.seek(0)
    return buf


def generate_pdf(rows: list[dict[str, Any]], headers: list[str], title: str = "CraftLeads Export") -> BytesIO:
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    width, height = letter
    y = height - 40
    c.setFont("Helvetica-Bold", 14)
    c.drawString(40, y, title)
    y -= 24
    c.setFont("Helvetica", 9)
    for idx, row in enumerate(rows[:200], start=1):
        line = f"{idx}. " + " | ".join(str(row.get(h, "")) for h in headers[:4])
        c.drawString(40, y, line[:105])
        y -= 14
        if y < 40:
            c.showPage()
            y = height - 40
            c.setFont("Helvetica", 9)
    c.save()
    buf.seek(0)
    return buf
