class PaymentSubject {
  constructor() {
    this.observers = [];
  }

  subscribe(observer) {
    this.observers.push(observer);
  }

  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }

  notify(paymentData) {
    this.observers.forEach(observer => {
      try {
        observer.update(paymentData);
      } catch (err) {
        console.error('[Observer Error] Failed to update observer:', err);
      }
    });
  }
}

class ConsoleLoggerObserver {
  update(payment) {
    console.log(`\x1b[36m[LLD Observer - AuditLog]\x1b[0m Payment recorded successfully:
  - Fee Record ID: ${payment._id}
  - Student ID: ${payment.student}
  - Amount Paid: ₹${payment.paidAmount}
  - Payment Method: ${payment.paymentMethod}
  - Paid Date: ${payment.paidDate}\n`);
  }
}

class ReceiptSimulatorObserver {
  update(payment) {
    console.log(`\x1b[35m[LLD Observer - ReceiptEmail]\x1b[0m Simulation: Sent email receipt to Student/Guardian:
  - Recipient: Student ID ${payment.student}
  - Message: Thank you for your payment of ₹${payment.paidAmount} via ${payment.paymentMethod}.\n`);
  }
}

// Global singleton instance of PaymentSubject
const paymentSubjectInstance = new PaymentSubject();

// Register concrete observers
paymentSubjectInstance.subscribe(new ConsoleLoggerObserver());
paymentSubjectInstance.subscribe(new ReceiptSimulatorObserver());

module.exports = paymentSubjectInstance;
