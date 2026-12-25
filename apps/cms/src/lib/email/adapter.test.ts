import { beforeEach, describe, expect, it, vi } from "vitest";

const nodemailerAdapter = vi.fn((options: unknown) => options);
vi.mock("@payloadcms/email-nodemailer", () => ({ nodemailerAdapter }));

const { createEmailAdapter } = await import("./adapter");

const base = {
  EMAIL_FROM_ADDRESS: "from@example.com",
  EMAIL_FROM_NAME: "Sender",
  SMTP_PORT: 587,
};

describe("createEmailAdapter", () => {
  beforeEach(() => nodemailerAdapter.mockClear());

  it("leaves email unconfigured without SMTP_HOST", () => {
    expect(createEmailAdapter(base)).toBeUndefined();
    expect(nodemailerAdapter).not.toHaveBeenCalled();
  });

  it("uses STARTTLS with credentials on port 587", () => {
    createEmailAdapter({ ...base, SMTP_HOST: "mail.example.com", SMTP_USER: "u", SMTP_PASS: "p" });

    expect(nodemailerAdapter).toHaveBeenCalledWith({
      defaultFromAddress: "from@example.com",
      defaultFromName: "Sender",
      transportOptions: {
        host: "mail.example.com",
        port: 587,
        secure: false,
        auth: { user: "u", pass: "p" },
      },
    });
  });

  it("uses implicit TLS on port 465 and no auth without a user", () => {
    createEmailAdapter({ ...base, SMTP_HOST: "mail.example.com", SMTP_PORT: 465 });

    expect(nodemailerAdapter).toHaveBeenCalledWith(
      expect.objectContaining({
        transportOptions: expect.objectContaining({ secure: true, auth: undefined }),
      }),
    );
  });
});
