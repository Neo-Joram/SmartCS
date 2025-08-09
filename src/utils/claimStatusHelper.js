/**
 * Utility functions for claim status management and display
 */

export const getClaimStatusInfo = (status) => {
  const statusMap = {
    SUBMITTED: {
      color: "blue",
      bgColor: "bg-blue-50",
      textColor: "text-blue-800",
      borderColor: "border-blue-400",
      step: 0,
      label: "Submitted",
      description: "Claim has been submitted and is awaiting review",
    },
    PENDING: {
      color: "orange",
      bgColor: "bg-orange-50",
      textColor: "text-orange-800",
      borderColor: "border-orange-400",
      step: 1,
      label: "Pending Review",
      description: "Claim is waiting for admin review",
    },
    IN_REVIEW: {
      color: "blue",
      bgColor: "bg-blue-50",
      textColor: "text-blue-800",
      borderColor: "border-blue-400",
      step: 2,
      label: "Under Review",
      description: "Claim is currently being reviewed",
    },
    UNDER_REVIEW: {
      color: "blue",
      bgColor: "bg-blue-50",
      textColor: "text-blue-800",
      borderColor: "border-blue-400",
      step: 2,
      label: "Under Review",
      description: "Claim is currently being reviewed by our team",
    },
    APPROVED: {
      color: "green",
      bgColor: "bg-green-50",
      textColor: "text-green-800",
      borderColor: "border-green-400",
      step: 3,
      label: "Approved",
      description:
        "Claim has been approved and compensation is being processed",
    },
    REJECTED: {
      color: "red",
      bgColor: "bg-red-50",
      textColor: "text-red-800",
      borderColor: "border-red-400",
      step: 3,
      label: "Rejected",
      description:
        "Claim has been rejected. Check resolution files for details",
    },
  };

  return statusMap[status] || statusMap.PENDING;
};

export const getClaimProgressStep = (status) => {
  const statusInfo = getClaimStatusInfo(status);
  return statusInfo.step;
};

export const formatClaimDate = (dateString) => {
  if (!dateString) return "Date not available";

  const date = new Date(dateString);
  return `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1
  ).padStart(2, "0")}/${date.getFullYear()} at ${date.toLocaleTimeString(
    "en-US",
    {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }
  )}`;
};

export const getStepsConfiguration = (claim) => {
  const statusInfo = getClaimStatusInfo(claim.status);

  return [
    {
      title: "Claim Submitted",
      status: "finish",
      description: claim.createdAt
        ? `Submitted on ${formatClaimDate(claim.createdAt)}`
        : "Claim has been successfully submitted to the system",
    },
    {
      title: claim.status === "PENDING" ? "Under Review" : "Processing",
      status:
        claim.status === "PENDING" ||
        claim.status === "IN_REVIEW" ||
        claim.status === "UNDER_REVIEW"
          ? "process"
          : claim.status === "APPROVED" || claim.status === "REJECTED"
          ? "finish"
          : "wait",
      description: statusInfo.description,
    },
    {
      title:
        claim.status === "APPROVED"
          ? "Approved & Resolved"
          : claim.status === "REJECTED"
          ? "Claim Rejected"
          : "Final Decision",
      status:
        claim.status === "APPROVED"
          ? "finish"
          : claim.status === "REJECTED"
          ? "error"
          : "wait",
      description:
        claim.status === "APPROVED"
          ? claim.resolvedAt
            ? `Approved and resolved on ${formatClaimDate(claim.resolvedAt)}`
            : "Your claim has been approved and compensation will be processed"
          : claim.status === "REJECTED"
          ? claim.resolvedAt
            ? `Rejected on ${formatClaimDate(claim.resolvedAt)}`
            : "Unfortunately, your claim has been rejected. Check resolution files for details"
          : "Awaiting final decision on your claim",
    },
  ];
};
