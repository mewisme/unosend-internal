export type UnosendEmailPriority = "high" | "normal" | "low";

export type UnosendTracking = {
  open?: boolean;
  click?: boolean;
};

/** Request body for POST /emails (subset we support). */
export type UnosendSendEmailRequest = {
  from: string;
  to: string[];
  subject: string;
  html?: string;
  text?: string;
  cc?: string[];
  bcc?: string[];
  reply_to?: string;
  scheduled_at?: string;
  headers?: Record<string, string>;
  tags?: Record<string, string>;
  tracking?: UnosendTracking;
  priority?: UnosendEmailPriority;
};

export type UnosendSendEmailResponseData = {
  id?: string;
  from?: string;
  to?: string[];
  subject?: string;
  status?: string;
  created_at?: string;
};

export type UnosendWrappedSuccess = {
  success: true;
  data: UnosendSendEmailResponseData;
};

export type UnosendErrorBody = {
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
};
