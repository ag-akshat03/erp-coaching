class FeeStatusStrategy {
  /**
   * Calculate status based on amounts and dates.
   * @param {number} amount
   * @param {number} paidAmount
   * @param {Date|string} dueDate
   * @returns {string} Status ('paid' | 'partial' | 'overdue' | 'pending')
   */
  calculate(amount, paidAmount, dueDate) {
    throw new Error('Calculate method must be implemented');
  }
}

class StandardFeeStatusStrategy extends FeeStatusStrategy {
  calculate(amount, paidAmount, dueDate) {
    if (paidAmount >= amount) {
      return 'paid';
    }
    if (paidAmount > 0) {
      return 'partial';
    }
    if (new Date() > new Date(dueDate)) {
      return 'overdue';
    }
    return 'pending';
  }
}

module.exports = {
  StandardFeeStatusStrategy,
  strategyContext: (strategy) => ({
    calculate: (amount, paidAmount, dueDate) => strategy.calculate(amount, paidAmount, dueDate)
  })
};
