const ONLINE_TRANSITIONS = {
  PLACED: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED"],
  RETURNED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: []
};

const COD_TRANSITIONS = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["PAID", "RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED"],
  RETURNED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: []
};

exports.canTransition = (currentStatus, newStatus, paymentMethod) => {
  const transitions =
    paymentMethod === "COD" ? COD_TRANSITIONS : ONLINE_TRANSITIONS;

  return transitions[currentStatus]?.includes(newStatus);
};
