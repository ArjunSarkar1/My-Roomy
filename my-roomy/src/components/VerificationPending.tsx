"use client";

import {
  ClockIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

interface VerificationPendingProps {
  userEmail?: string;
  verificationStatus: "pending" | "approved" | "rejected";
}

export default function VerificationPending({
  userEmail,
  verificationStatus,
}: VerificationPendingProps) {
  const getStatusConfig = () => {
    switch (verificationStatus) {
      case "pending":
        return {
          icon: ClockIcon,
          title: "Account Verification Pending",
          message:
            "Your account is currently under review. We are verifying your University of Manitoba student status.",
          bgColor: "bg-yellow-50",
          borderColor: "border-yellow-200",
          iconColor: "text-yellow-600",
          textColor: "text-yellow-800",
        };
      case "approved":
        return {
          icon: ShieldCheckIcon,
          title: "Account Verified",
          message:
            "Your University of Manitoba student status has been verified. You now have full access to My Roomy.",
          bgColor: "bg-green-50",
          borderColor: "border-green-200",
          iconColor: "text-green-600",
          textColor: "text-green-800",
        };
      case "rejected":
        return {
          icon: ExclamationTriangleIcon,
          title: "Verification Failed",
          message:
            "We were unable to verify your University of Manitoba student status. Please contact support for assistance.",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
          iconColor: "text-red-600",
          textColor: "text-red-800",
        };
      default:
        return {
          icon: ClockIcon,
          title: "Account Verification Pending",
          message: "Your account is currently under review.",
          bgColor: "bg-yellow-50",
          borderColor: "border-yellow-200",
          iconColor: "text-yellow-600",
          textColor: "text-yellow-800",
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div
      className={`rounded-lg border ${config.borderColor} ${config.bgColor} p-6`}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <Icon className={`h-8 w-8 ${config.iconColor}`} />
        </div>
        <div className="ml-4 flex-1">
          <h3 className={`text-lg font-semibold ${config.textColor}`}>
            {config.title}
          </h3>
          <p className={`mt-2 text-sm ${config.textColor}`}>{config.message}</p>

          {verificationStatus === "pending" && (
            <div className="mt-4 space-y-3">
              <div className={`text-sm ${config.textColor}`}>
                <p className="font-medium">What happens next:</p>
                <ul className="mt-2 list-disc list-inside space-y-1">
                  <li>We&apos;ll verify your @myumanitoba.ca email address</li>
                  <li>
                    We&apos;re reviewing your documents and you&apos;ll receive
                    an email once verified
                  </li>
                  <li>Verification typically takes 1-2 business days</li>
                </ul>
              </div>

              {userEmail && (
                <div className={`text-sm ${config.textColor}`}>
                  <p>
                    <span className="font-medium">Email:</span> {userEmail}
                  </p>
                </div>
              )}

              <div className={`text-sm ${config.textColor}`}>
                <p className="font-medium">Need help?</p>
                <p>
                  Contact our support team at{" "}
                  <a
                    href="mailto:support@myroomy.ca"
                    className="underline hover:no-underline"
                  >
                    support@myroomy.ca
                  </a>
                </p>
              </div>
            </div>
          )}

          {verificationStatus === "rejected" && (
            <div className="mt-4">
              <div className={`text-sm ${config.textColor}`}>
                <p className="font-medium">Next steps:</p>
                <ul className="mt-2 list-disc list-inside space-y-1">
                  <li>
                    Check that you&apos;re using your @myumanitoba.ca email
                    address
                  </li>
                  <li>Ensure your student ID is correct</li>
                  <li>Contact support if you believe this is an error</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
