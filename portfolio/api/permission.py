import frappe


def has_app_permission() -> bool:
	if frappe.session.user == "Administrator":
		return True
	return "System Manager" in frappe.get_roles()