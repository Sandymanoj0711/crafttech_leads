from urllib.parse import quote


def format_whatsapp_message(
    name: str,
    lead_type: str,
    district: str,
    address: str | None = None,
    phone: str | None = None,
    website: str | None = None,
) -> str:
    addr = f" – {address}" if address else ""
    ph = phone or "N/A"
    web = website or "No website"
    return (
        f"*{name}* ({lead_type})\n"
        f"📍 {district}{addr}\n"
        f"📞 {ph}\n"
        f"🌐 {web}\n"
        f"_Shared via CraftLeads by CraftTech_"
    )


def build_whatsapp_link(message: str) -> str:
    return f"https://wa.me/?text={quote(message)}"
