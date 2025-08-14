class BudgetTracker {
  constructor() {
    this.dailyExpenses = JSON.parse(localStorage.getItem("dailyExpenses")) || []
    this.monthlyExpenses = JSON.parse(localStorage.getItem("monthlyExpenses")) || []

    this.initializeEventListeners()
    this.renderExpenses()
    this.updateSummary()

    // Set today's date as default
    document.getElementById("expenseDate").valueAsDate = new Date()
  }

  initializeEventListeners() {
    // Daily expenses form
    document.getElementById("dailyExpenseForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.addDailyExpense()
    })

    // Monthly expenses form
    document.getElementById("monthlyExpenseForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.addMonthlyExpense()
    })
  }

  addDailyExpense() {
    const date = document.getElementById("expenseDate").value
    const description = document.getElementById("expenseDescription").value
    const debitAmount = Number.parseFloat(document.getElementById("debitAmount").value) || 0
    const creditAmount = Number.parseFloat(document.getElementById("creditAmount").value) || 0

    if (!date || !description || (debitAmount === 0 && creditAmount === 0)) {
      alert("Por favor, preencha todos os campos obrigatórios e pelo menos um valor.")
      return
    }

    const expense = {
      id: Date.now(),
      date,
      description,
      debitAmount,
      creditAmount,
    }

    this.dailyExpenses.push(expense)
    this.saveToLocalStorage()
    this.renderExpenses()
    this.updateSummary()
    this.clearDailyForm()
  }

  addMonthlyExpense() {
    const description = document.getElementById("monthlyDescription").value
    const debitAmount = Number.parseFloat(document.getElementById("monthlyDebitAmount").value) || 0
    const creditAmount = Number.parseFloat(document.getElementById("monthlyCreditAmount").value) || 0

    if (!description || (debitAmount === 0 && creditAmount === 0)) {
      alert("Por favor, preencha todos os campos obrigatórios e pelo menos um valor.")
      return
    }

    const expense = {
      id: Date.now(),
      description,
      debitAmount,
      creditAmount,
    }

    this.monthlyExpenses.push(expense)
    this.saveToLocalStorage()
    this.renderExpenses()
    this.updateSummary()
    this.clearMonthlyForm()
  }

  deleteDailyExpense(id) {
    this.dailyExpenses = this.dailyExpenses.filter((expense) => expense.id !== id)
    this.saveToLocalStorage()
    this.renderExpenses()
    this.updateSummary()
  }

  deleteMonthlyExpense(id) {
    this.monthlyExpenses = this.monthlyExpenses.filter((expense) => expense.id !== id)
    this.saveToLocalStorage()
    this.renderExpenses()
    this.updateSummary()
  }

  renderExpenses() {
    this.renderDailyExpenses()
    this.renderMonthlyExpenses()
  }

  renderDailyExpenses() {
    const container = document.getElementById("dailyExpensesList")

    if (this.dailyExpenses.length === 0) {
      container.innerHTML = '<div class="empty-state">Nenhum gasto diário registrado ainda.</div>'
      return
    }

    // Sort by date (newest first)
    const sortedExpenses = [...this.dailyExpenses].sort((a, b) => new Date(b.date) - new Date(a.date))

    container.innerHTML = sortedExpenses
      .map(
        (expense) => `
            <div class="expense-row">
                <span>${this.formatDate(expense.date)}</span>
                <span>${expense.description}</span>
                <span class="amount-debit">${expense.debitAmount > 0 ? this.formatCurrency(expense.debitAmount) : "-"}</span>
                <span class="amount-credit">${expense.creditAmount > 0 ? this.formatCurrency(expense.creditAmount) : "-"}</span>
                <span>
                    <button class="delete-btn" onclick="budgetTracker.deleteDailyExpense(${expense.id})">
                        Excluir
                    </button>
                </span>
            </div>
        `,
      )
      .join("")
  }

  renderMonthlyExpenses() {
    const container = document.getElementById("monthlyExpensesList")

    if (this.monthlyExpenses.length === 0) {
      container.innerHTML = '<div class="empty-state">Nenhum gasto mensal registrado ainda.</div>'
      return
    }

    container.innerHTML = this.monthlyExpenses
      .map(
        (expense) => `
            <div class="expense-row">
                <span>${expense.description}</span>
                <span class="amount-debit">${expense.debitAmount > 0 ? this.formatCurrency(expense.debitAmount) : "-"}</span>
                <span class="amount-credit">${expense.creditAmount > 0 ? this.formatCurrency(expense.creditAmount) : "-"}</span>
                <span>
                    <button class="delete-btn" onclick="budgetTracker.deleteMonthlyExpense(${expense.id})">
                        Excluir
                    </button>
                </span>
            </div>
        `,
      )
      .join("")
  }

  updateSummary() {
    const dailyDebit = this.dailyExpenses.reduce((sum, expense) => sum + expense.debitAmount, 0)
    const dailyCredit = this.dailyExpenses.reduce((sum, expense) => sum + expense.creditAmount, 0)

    const monthlyDebit = this.monthlyExpenses.reduce((sum, expense) => sum + expense.debitAmount, 0)
    const monthlyCredit = this.monthlyExpenses.reduce((sum, expense) => sum + expense.creditAmount, 0)

    const totalDebit = dailyDebit + monthlyDebit
    const totalCredit = dailyCredit + monthlyCredit
    const balance = totalCredit - totalDebit

    document.getElementById("totalDebit").textContent = this.formatCurrency(totalDebit)
    document.getElementById("totalCredit").textContent = this.formatCurrency(totalCredit)
    document.getElementById("monthlyBalance").textContent = this.formatCurrency(balance)

    // Update balance color based on positive/negative
    const balanceElement = document.getElementById("monthlyBalance")
    balanceElement.style.color = balance >= 0 ? "#10b981" : "#ef4444"
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount)
  }

  formatDate(dateString) {
    return new Date(dateString + "T00:00:00").toLocaleDateString("pt-BR")
  }

  clearDailyForm() {
    document.getElementById("expenseDescription").value = ""
    document.getElementById("debitAmount").value = ""
    document.getElementById("creditAmount").value = ""
    document.getElementById("expenseDate").valueAsDate = new Date()
  }

  clearMonthlyForm() {
    document.getElementById("monthlyDescription").value = ""
    document.getElementById("monthlyDebitAmount").value = ""
    document.getElementById("monthlyCreditAmount").value = ""
  }

  saveToLocalStorage() {
    localStorage.setItem("dailyExpenses", JSON.stringify(this.dailyExpenses))
    localStorage.setItem("monthlyExpenses", JSON.stringify(this.monthlyExpenses))
  }
}

// Initialize the budget tracker when the page loads
const budgetTracker = new BudgetTracker()
