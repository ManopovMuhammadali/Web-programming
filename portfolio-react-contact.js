(function () {
  "use strict";

  if (!window.React || !window.ReactDOM) {
    const mount = document.getElementById("portfolio-react-contact-root");

    if (mount) {
      mount.textContent =
        "The React contact demo could not load. Please check the React CDN connection.";
    }

    return;
  }

  const h = window.React.createElement;
  const useState = window.React.useState;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const EMPTY = {
    name: "",
    email: "",
    reason: "",
    source: "",
    message: "",
    consent: false
  };

  const REASONS = [
    "Internship or job opportunity",
    "Project collaboration",
    "Event or speaking invitation",
    "Just saying hello"
  ];

  function PortfolioReactContact() {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [sentName, setSentName] = useState("");

    function handleChange(event) {
      const { name, value, type, checked } = event.target;

      setForm(previous => ({
        ...previous,
        [name]: type === "checkbox" ? checked : value
      }));

      setErrors(previous => ({
        ...previous,
        [name]: ""
      }));
    }

    function handleSubmit(event) {
      event.preventDefault();

      const nextErrors = {};

      if (form.name.trim().length < 2) {
        nextErrors.name = "Enter your name (at least 2 characters).";
      }

      if (!form.email.trim()) {
        nextErrors.email = "Enter your email address.";
      } else if (!EMAIL_PATTERN.test(form.email.trim())) {
        nextErrors.email =
          "Use a valid email format, such as name@example.com.";
      }

      if (!form.reason) {
        nextErrors.reason = "Choose a reason for getting in touch.";
      }

      if (!form.message.trim()) {
        nextErrors.message = "Write a short message before continuing.";
      }

      if (!form.consent) {
        nextErrors.consent =
          "Please confirm that this is a demo submission.";
      }

      setErrors(nextErrors);

      if (Object.keys(nextErrors).length > 0) {
        return;
      }

      console.log("Portfolio React contact form:", form);
      setSentName(form.name.trim());
    }

    function fieldError(name) {
      return errors[name]
        ? h(
            "p",
            {
              className: "prc-error",
              id: "prc-" + name + "-error",
              role: "alert"
            },
            errors[name]
          )
        : null;
    }

    if (sentName) {
      return h(
        "div",
        { className: "prc-success", role: "status" },
        h("p", { className: "prc-kicker" }, "MESSAGE PREVIEWED"),
        h("h3", null, "Thank you, " + sentName + "."),
        h(
          "p",
          null,
          "Your details passed validation and were logged in the browser console. No message was sent or stored."
        ),
        h(
          "button",
          {
            className: "prc-button prc-button-secondary",
            type: "button",
            onClick: function () {
              setSentName("");
              setForm(EMPTY);
              setErrors({});
            }
          },
          "Write another message"
        )
      );
    }

    return h(
      "form",
      {
        className: "prc-form",
        onSubmit: handleSubmit,
        noValidate: true
      },

      h(
        "div",
        { className: "prc-grid" },

        h(
          "div",
          null,
          h("label", { htmlFor: "prc-name" }, "Your name *"),
          h("input", {
            id: "prc-name",
            name: "name",
            type: "text",
            autoComplete: "name",
            value: form.name,
            onChange: handleChange,
            "aria-invalid": Boolean(errors.name),
            "aria-describedby": errors.name
              ? "prc-name-error"
              : undefined
          }),
          fieldError("name")
        ),

        h(
          "div",
          null,
          h("label", { htmlFor: "prc-email" }, "Email address *"),
          h("input", {
            id: "prc-email",
            name: "email",
            type: "email",
            autoComplete: "email",
            value: form.email,
            onChange: handleChange,
            "aria-invalid": Boolean(errors.email),
            "aria-describedby": errors.email
              ? "prc-email-error"
              : undefined
          }),
          fieldError("email")
        )
      ),

      h(
        "fieldset",
        {
          className: "prc-fieldset",
          "aria-describedby": errors.reason
            ? "prc-reason-error"
            : undefined
        },
        h("legend", null, "What would you like to discuss? *"),

        h(
          "div",
          { className: "prc-options" },

          REASONS.map(reason =>
            h(
              "label",
              { className: "prc-choice", key: reason },
              h("input", {
                type: "radio",
                name: "reason",
                value: reason,
                checked: form.reason === reason,
                onChange: handleChange
              }),
              h("span", null, reason)
            )
          )
        ),

        fieldError("reason")
      ),

      h("label", { htmlFor: "prc-source" },
        "How did you find this portfolio?"
      ),

      h(
        "select",
        {
          id: "prc-source",
          name: "source",
          value: form.source,
          onChange: handleChange
        },
        h("option", { value: "" }, "Choose an option (optional)"),
        h("option", { value: "University" }, "University"),
        h("option", { value: "GitHub" }, "GitHub"),
        h("option", { value: "A friend" }, "A friend"),
        h("option", { value: "Other" }, "Other")
      ),

      h("label", { htmlFor: "prc-message" }, "Message *"),

      h("textarea", {
        id: "prc-message",
        name: "message",
        rows: 4,
        maxLength: 500,
        value: form.message,
        onChange: handleChange,
        "aria-invalid": Boolean(errors.message),
        "aria-describedby": errors.message
          ? "prc-message-error prc-count"
          : "prc-count"
      }),

      h(
        "div",
        {
          className: "prc-meta",
          id: "prc-count",
          "aria-live": "polite"
        },
        form.message.length + " / 500 characters"
      ),

      fieldError("message"),

      h(
        "label",
        { className: "prc-consent" },
        h("input", {
          type: "checkbox",
          name: "consent",
          checked: form.consent,
          onChange: handleChange,
          "aria-invalid": Boolean(errors.consent),
          "aria-describedby": errors.consent
            ? "prc-consent-error"
            : undefined
        }),
        h(
          "span",
          null,
          "I understand this form is a local React demonstration and will not send my message."
        )
      ),

      fieldError("consent"),

      h(
        "button",
        { className: "prc-button", type: "submit" },
        "Preview message →"
      ),

      h(
        "p",
        { className: "prc-note" },
        "React-controlled fields · shared change handler · validation · local demo only"
      )
    );
  }

  const mount = document.getElementById("portfolio-react-contact-root");

  if (mount) {
    window.ReactDOM.createRoot(mount).render(
      h(PortfolioReactContact)
    );
  }
})();
