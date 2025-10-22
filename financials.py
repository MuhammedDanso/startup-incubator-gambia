def parse_amount(x):
    try:
        return float(str(x).replace(',',''))
    except:
        return 0.0

def build_financials(initial_budget, currency='GMD'):
    b = parse_amount(initial_budget)
    years = [2026, 2027, 2028]
    financials = {}
    revenue = max(0.0, b * 1.5)
    cost = b * 0.8
    for i, y in enumerate(years):
        revenue = revenue * (1 + 0.4 * (i > 0))
        cost = cost * (1 + 0.2 * (i > 0))
        profit = revenue - cost
        financials[y] = {'revenue': round(revenue, 2), 'cost': round(cost, 2), 'profit': round(profit, 2), 'currency': currency}
    return financials
