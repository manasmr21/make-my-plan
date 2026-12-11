// Copy from the archived landing page. Fields ending in Html preserve its inline links and emphasis.

export const LANDING = {
  hero: {
    kicker: "Financial planning from Artha Advisory, a SEBI registered investment adviser",
    title: [
      "Plan your money",
      "with clarity."
    ],
    lead: "Make My Plan is a low-cost, one-time financial plan for people starting out. Answer a few questions and get a plan made for you: the insurance you need, an emergency fund, and where to invest for every goal.",
    links: [
      {
        label: "Make my plan",
        href: "/apply",
        trackPlacement: "hero"
      },
      {
        label: "See how advice is worked out",
        href: "#advice"
      }
    ],
    highlights: [
      {
        title: "No commissions",
        description: "on anything you buy"
      },
      {
        title: "Pay after you sign",
        description: "with Aadhaar eSign"
      },
      {
        title: "One-time fee",
        description: "₹1,000 to ₹5,000"
      }
    ],
    sample: {
      title: "Ananya’s financial plan",
      tag: "Sample report",
      riskLabel: "Risk profile",
      caption: "An illustrative client. Your plan is worked out from your own answers using the same rules.",
      locationAndWork: "Bhubaneswar, salaried, one dependent",
      rows: [
        {
          title: "Emergency fund",
          description: "months of expenses plus EMIs"
        },
        {
          title: "Health insurance",
          description: "Minimum sum insured"
        },
        {
          title: "Term life insurance",
          description: "Additional cover, rounded up"
        },
        {
          title: "Personal accident",
          description: "Minimum cover"
        },
        {
          title: "Model portfolios",
          description: "Short, medium and long term"
        }
      ]
    }
  },
  registration: [
    {
      title: "Registered with",
      description: "SEBI"
    },
    {
      title: "Registration no.",
      description: "INA000022251"
    },
    {
      title: "BSE enlistment no.",
      description: "2479"
    },
    {
      title: "Grievances resolved within",
      description: "21 working days"
    }
  ],
  audience: {
    title: "Made for people starting their financial journey.",
    intro: "Make My Plan is a low-cost, SEBI-compliant plan for someone who is starting out, or is in the early stage of, managing their money. It is a foundation to build on until your net worth needs one-on-one advice.",
    suitable: {
      title: "It suits you if you are",
      items: [
        "between 18 and 35 years old",
        "about to start earning, or have just started",
        "someone who has built some savings or investments",
        "ready to share your income, expenses, assets and loans so the plan fits you"
      ]
    },
    unsuitable: {
      title: "It is not designed for you if you are",
      items: [
        "looking for a highly bespoke portfolio, or are an HNI or UHNI",
        "seeking guaranteed returns, quick tips or to get rich quickly",
        "unwilling to provide financial information",
        "an NRI, or a corporate body",
        "retired, or going to retire within 10 years"
      ]
    },
    consultation: {
      prompt: "Not the right fit?",
      href: "#consult",
      label: "Ask for one-on-one advice instead"
    },
    purpose: {
      title: "Why we built it",
      description: "To make financial advice cheaper, and to reach every person who wants to start their financial journey in the right direction."
    },
    principles: [
      {
        title: "No commissions",
        description: "We earn nothing from the insurance or investments you buy."
      },
      {
        title: "Pay after you sign",
        description: "Payment comes only after your Aadhaar OTP eSign."
      },
      {
        title: "SEBI registered",
        description: "Advice from a registered investment adviser, Reg. No. INA000022251."
      },
      {
        title: "Fair to everyone",
        description: "No discrimination by gender, race or religion."
      }
    ]
  },
  deliverables: {
    title: "Three documents, one clear plan.",
    intro: "Make My Plan is a one-time service. You receive three files during onboarding and after payment.",
    documents: [
      {
        title: "Client agreement",
        description: "The standard SEBI agreement between you and Artha Advisory, signed with your Aadhaar eSign."
      },
      {
        title: "Payment receipt",
        description: "Shows the service amount, the tax paid and the total amount paid."
      },
      {
        title: "Financial Plan report",
        description: "Tailor-made from your risk profile, income, expenses, assets, loans and personal needs."
      }
    ],
    inside: {
      title: "Inside your Financial Plan report",
      steps: [
        {
          title: "Build an emergency fund",
          description: "The exact amount, worked out from your expenses, EMIs, dependents and job stability."
        },
        {
          title: "Protect your health and income",
          description: "Recommended health, term life and personal accident covers, with plans to compare."
        },
        {
          title: "Invest for each goal",
          description: "Three model portfolios, for short, medium and long-term goals, chosen by your risk profile."
        },
        {
          title: "Put the plan into action",
          description: "How to buy each cover and investment at the lowest cost, through any platform you like."
        }
      ]
    },
    endOfService: "Once you receive your Financial Plan report, Artha Advisory’s responsibility under this service ends, and you are not considered an active client.",
    previewCards: [
      {
        brand: "Artha Advisory",
        title: "Client agreement",
        signature: "eSigned with Aadhaar OTP"
      },
      {
        brand: "Artha Advisory",
        title: "Payment receipt",
        rows: [
          {
            label: "Make My Plan fee",
            value: "₹ ●●●●"
          },
          {
            label: "GST",
            value: "₹ ●●●"
          },
          {
            label: "Gateway charges",
            value: "₹ ●●"
          },
          {
            label: "Total paid",
            value: "₹ ●●●●"
          }
        ]
      },
      {
        brand: "Make My Plan",
        title: "Your financial plan",
        rows: [
          {
            label: "Emergency fund",
            value: "●●●"
          },
          {
            label: "Health insurance",
            value: "●●●"
          },
          {
            label: "Term life insurance",
            value: "●●●"
          },
          {
            label: "Personal accident",
            value: "●●●"
          },
          {
            label: "Model portfolios",
            value: "●  ●  ●"
          }
        ]
      }
    ]
  },
  advice: {
    title: "See how your advice is worked out.",
    intro: "These are the same rules we use to prepare your report. Try them with your own numbers. Nothing you type here is saved or sent anywhere.",
    tabListLabel: "Advice areas",
    tabs: [
      {
        id: "tab-inv",
        panelId: "pan-inv",
        label: "Investments"
      },
      {
        id: "tab-ins",
        panelId: "pan-ins",
        label: "Insurance"
      },
      {
        id: "tab-ef",
        panelId: "pan-ef",
        label: "Emergency fund"
      }
    ],
    investments: {
      title: "Your risk profile picks your portfolios.",
      intro: "You answer 15 questions. Each answer scores 2, 4, 6, 8 or 10 points, so your total runs from 30 to 120. The total places you in a risk category, and the category chooses three model portfolios: one each for short, medium and long-term goals.",
      gaugeTitle: "Risk Profile Score gauge from 30 to 120",
      slider: {
        label: "Move the slider to try a score",
        min: 30,
        max: 120,
        step: 2,
        defaultValue: 60,
        ticks: [
          30,
          51,
          71,
          96,
          120
        ]
      },
      tableCaption: "Risk Profile Score, category and model portfolios",
      tableHeadersHtml: [
        "Score",
        "Risk category",
        "Short term<br>0 to 3 years",
        "Medium term<br>3 to 7 years",
        "Long term<br>over 7 years"
      ],
      note: "Model portfolio funds and weights come from our Investment thesis, which we review every quarter to track performance and make changes when needed.",
      questionsLabel: "All 15 questions and what each answer scores"
    },
    insurance: {
      title: "Health, life and accident cover.",
      intro: "Your post-tax income and city decide your health and accident cover. Term life cover is based on your Human Life Value: your expenses, inflation, long-term equity return, current and retirement age, and your liabilities.",
      termHeading: "For your term life cover",
      inputs: [
        {
          id: "x_inc",
          label: "Post-tax annual income (₹)",
          defaultValue: 1200000,
          money: true
        },
        {
          id: "x_city",
          label: "Where do you live?",
          defaultValue: "No",
          options: [
            [
              "No",
              "Non-metro city"
            ],
            [
              "Yes",
              "Metro city"
            ]
          ]
        }
      ],
      termInputs: [
        {
          id: "x_age",
          label: "Current age",
          defaultValue: 32
        },
        {
          id: "x_ret",
          label: "Planned retirement age",
          defaultValue: 65
        },
        {
          id: "x_exp",
          label: "Monthly expenses, excluding EMIs (₹)",
          defaultValue: 40000,
          money: true
        },
        {
          id: "x_loan",
          label: "Total loans outstanding (₹)",
          defaultValue: 3000000,
          money: true
        },
        {
          id: "x_goal",
          label: "Amount your dependents need for their life goals after your demise (₹)",
          defaultValue: 10000000,
          money: true,
          wide: true
        },
        {
          id: "x_cov",
          label: "Existing life cover, excluding employer cover (₹)",
          defaultValue: 7500000,
          money: true
        },
        {
          id: "x_ast",
          label: "Total assets (₹)",
          defaultValue: 2500000,
          money: true
        }
      ],
      featuresHeading: "Features every health plan should have, built in or as an add-on",
      termPlansHeading: "Term life insurance plans we compare",
      accidentPlansHeading: "Personal accident insurance plans we compare",
      disclaimer: "We review the recommended insurance plans every quarter and update them if anything changes. Insurance products are not under the regulatory purview of SEBI.",
      retirementWarning: "Enter a retirement age above your current age.",
      noExtraCover: "No extra cover needed",
      existingCover: "Your existing cover and assets are enough for now.",
      noAccidentCover: "Not needed while post-tax income is below ₹7.5 lakh. Revisit when your income grows.",
      resultHeadings: [
        "Health insurance",
        "Term life insurance",
        "Personal accident insurance"
      ],
      plansLabel: "Plans to compare",
      termLedgerLabels: [
        "Human Life Value: expenses until retirement",
        "Add: loans outstanding",
        "Add: dependents’ life goals",
        "Less: existing life cover",
        "Less: total assets",
        "Cover needed"
      ]
    },
    emergency: {
      title: "How many months of cushion do you need?",
      intro: "We start with 1 month of expenses and add months for dependents, the outlook for your industry and how stable your income is. Your fund is the months needed times your monthly expenses plus EMIs.",
      inputs: [
        {
          id: "x_dep",
          label: "Does anyone depend on your income?",
          defaultValue: "Yes",
          options: [
            "Yes",
            "No"
          ]
        },
        {
          id: "x_ind",
          label: "Your industry",
          defaultValue: "Growing/Many Jobs"
        },
        {
          id: "x_src",
          label: "Income source",
          defaultValue: "Salary",
          options: [
            "Salary",
            "Business"
          ]
        },
        {
          id: "x_nsrc",
          label: "Number of income sources",
          defaultValue: "1",
          options: [
            [
              "1",
              "1"
            ],
            [
              "2",
              "2"
            ],
            [
              "3",
              "3 or more"
            ]
          ]
        },
        {
          id: "x_mexp",
          label: "Monthly expenses, excluding EMIs (₹)",
          defaultValue: 40000,
          money: true
        },
        {
          id: "x_emi",
          label: "Monthly EMIs (₹)",
          defaultValue: 0,
          money: true,
          hint: "Enter 0 if you have no loans"
        }
      ],
      resultHeading: "Your emergency fund",
      resultNote: "Keep it apart from your investments, somewhere you can withdraw it quickly, and use it only for emergencies such as a job loss.",
      tableCaption: "How months are added",
      tableHeaders: [
        "Start with",
        "Dependents",
        "Industry",
        "Source of income"
      ],
      rulesHtml: [
        "1 month of monthly expenses",
        "Yes: add 3 months<br>No: add 0 months",
        "Dying, few jobs: add 3<br>Dying, many jobs: add 1<br>Growing, few jobs: add 1<br>Growing, many jobs: add 0",
        "Salary, 1 source: add 3<br>Salary, 2 sources: add 1<br>Salary, 3 sources: add 0<br>Business: add 5"
      ]
    }
  },
  process: {
    title: "Seven steps from sign-up to your report.",
    intro: "The online application covers the first two steps. Your answers are saved on your device as you go, so you can stop and come back.",
    steps: [
      {
        title: "Basic details",
        description: "Name as per PAN, PAN, date of birth and contact details."
      },
      {
        title: "Risk profile",
        description: "15 drop-down questions, then a few about your income and expenses."
      },
      {
        title: "KYC",
        description: "We fetch your KYC from the KRA, with your consent."
      },
      {
        title: "Agreement eSign",
        description: "Read the agreement and sign with Aadhaar OTP."
      },
      {
        title: "Payment",
        description: "See the fee, tax and charges, then pay securely."
      },
      {
        title: "Final report",
        description: "Download your Financial Plan report. It is also emailed."
      },
      {
        title: "Survey",
        description: "Tell us how we did."
      }
    ],
    questionsHeading: "What we will ask you",
    questionsIntro: "Only what we need for your plan. Where an answer is a choice, you pick it from a drop-down.",
    questions: [
      {
        title: "For your investment advice",
        paragraphsHtml: [
          "15 questions about your savings, experience, reaction to market falls, knowledge and goals. Your answers add up to a Risk Profile Score, which places you in a category and chooses your model portfolios."
        ],
        defaultOpen: true
      },
      {
        title: "For your insurance advice",
        paragraphsHtml: [],
        itemsHtml: [
          "<b>Post-tax annual income</b>, for health plan, health cover and personal accident cover recommendations",
          "<b>Whether you live in a metro city</b>, because the minimum health cover differs",
          "<b>For term life cover:</b> current age, planned retirement age, monthly expenses excluding EMIs, total loans outstanding, the amount your dependents would need for their life goals after your demise, existing life cover excluding employer cover, and total assets"
        ],
        ordered: false
      },
      {
        title: "For your emergency fund",
        paragraphsHtml: [],
        itemsHtml: [
          "Whether anyone depends on your income",
          "Your industry: dying or growing, with few or many jobs",
          "Your income source, salary or business, and the number of income sources",
          "Your monthly EMIs"
        ],
        ordered: false
      }
    ],
    cta: {
      label: "Make my plan",
      href: "/apply",
      trackPlacement: "steps"
    }
  },
  implementation: {
    title: "Putting your plan into action.",
    intro: "You are free to buy the insurance and investments we recommend through any mode, online or offline. We suggest low-commission or no-commission routes, and we receive no commission, directly or indirectly, on anything you buy.",
    rows: [
      {
        title: "Health insurance",
        items: [
          "If you can follow up with the insurer yourself, buy directly from the insurer’s website.",
          "If you want someone to support you during a claim, buy through an agent in your locality, or use a platform such as Ditto or Policybazaar."
        ]
      },
      {
        title: "Term life and personal accident insurance",
        description: "Buy directly from the insurer’s website. You can also use a platform such as Ditto or Policybazaar."
      },
      {
        title: "Investments",
        items: [
          "Always buy direct plans of mutual funds, not regular plans.",
          "Choose the growth option, not IDCW.",
          "Prefer low-cost platforms that offer direct mutual fund schemes, or use MF Central."
        ]
      }
    ]
  },
  pricing: {
    title: "One plan, one transparent fee.",
    product: "Make My Plan",
    amount: "₹1,000 to ₹5,000",
    description: "A one-time fee. The price depends on demand, promotional offers and the cost of the service. You see the final fee, the GST and any payment gateway charges before you pay.",
    cta: {
      label: "Make my plan",
      href: "/apply",
      trackPlacement: "pricing"
    },
    coverageHeading: "What the fee covers",
    included: [
      "Your risk profile, score and category",
      "Your emergency fund amount",
      "Health, term life and personal accident cover recommendations, with plans to compare",
      "Three model portfolios for short, medium and long-term goals",
      "Your SEBI client agreement and payment receipt"
    ],
    paymentNote: "You pay only after you eSign the agreement. Pay through the secure payment gateway only; we never ask for payment to a personal account."
  },
  faq: {
    title: "Questions, answered.",
    contactHtml: "Can’t find what you need? Call <a href=\"tel:+917735736380\">+91 77357-36380</a> or write to <a href=\"mailto:contacts@arthaadvisoryia.com\">contacts@arthaadvisoryia.com</a>, Monday to Saturday, 10 AM to 6 PM.",
    items: [
      {
        title: "What is Make My Plan?",
        paragraphsHtml: [
          "Make My Plan (MMP) is a one-time, low-cost financial plan from Artha Advisory, a SEBI registered investment adviser. You answer questions about your risk appetite and finances, and receive a Financial Plan report with your emergency fund, insurance covers and three model portfolios."
        ],
        defaultOpen: true
      },
      {
        title: "Who should use it?",
        paragraphsHtml: [
          "It is built for people between 18 and 35 who are about to start earning, or have just started, and have some savings or investments. It is not designed for HNIs or UHNIs, NRIs, corporate bodies, or people who are retired or retiring within 10 years. If that is you, use the one-on-one consultation form."
        ]
      },
      {
        title: "How much does it cost, and when do I pay?",
        paragraphsHtml: [
          "The fee is between ₹1,000 and ₹5,000, depending on demand, offers and the cost of the service. Before you pay, you see the fee, GST and any payment gateway charges. You pay only after you have signed the agreement with your Aadhaar eSign."
        ]
      },
      {
        title: "Do you earn commission on what you recommend?",
        paragraphsHtml: [
          "No. Artha Advisory does not receive any commission, directly or indirectly, on any insurance or investment you buy. Our only income from Make My Plan is the fee you pay."
        ]
      },
      {
        title: "Do I have to buy the products through you?",
        paragraphsHtml: [
          "No. You are free to buy through any mode, online or offline. We recommend direct mutual fund plans with the growth option, low-cost platforms or MF Central, and buying insurance directly from the insurer where you can."
        ]
      },
      {
        title: "Why do you need my PAN and KYC?",
        paragraphsHtml: [
          "SEBI requires investment advisers to complete KYC for every client before giving advice. With your consent, we fetch your KYC from a KYC Registration Agency using your PAN. If your KYC is not complete, we show you how to complete it first."
        ]
      },
      {
        title: "Will you track my plan after I get the report?",
        paragraphsHtml: [
          "No. Make My Plan is a one-time service. Once you receive your report, our responsibility under this service ends and you are not considered an active client. Revisit your plan, or ask us for a fresh one, after a big change such as marriage, a child, a new job or a home loan."
        ]
      },
      {
        title: "Does the plan guarantee returns?",
        paragraphsHtml: [
          "No. Investment in securities markets is subject to market risks, and no adviser can promise returns. Be wary of anyone who does. Our model portfolios are reviewed every quarter, and the report shows them as on the report date."
        ]
      },
      {
        title: "How do I raise a complaint?",
        paragraphsHtml: [
          "Write to our grievance officer at <a href=\"mailto:contacts@arthaadvisoryia.com\">contacts@arthaadvisoryia.com</a>. We aim to resolve complaints within 21 working days. If you are not satisfied, you can escalate on SEBI SCORES and then the Online Dispute Resolution portal. See <a href=\"#disclosures\">SEBI disclosures</a> for the details."
        ]
      }
    ]
  },
  consultation: {
    title: "Want one-on-one advice instead?",
    intro: "If you need a bespoke plan, or Make My Plan is not designed for you, tell us what you are looking for. The Artha Advisory team will reach out to understand your needs and let you know if we can serve them.",
    audience: [
      "HNIs and UHNIs who want a bespoke portfolio",
      "People retiring within 10 years, or already retired",
      "Anyone whose needs go beyond a starter plan"
    ],
    fields: {
      name: "Full name",
      mobile: "Mobile number",
      email: "Email",
      city: "City",
      need: "What are you looking for?",
      message: "Tell us a little more (optional)",
      consent: "I agree that Artha Advisory may contact me by phone, SMS or email about my request."
    },
    mobileHint: "10 digits, without +91",
    needs: [
      "Select",
      "A bespoke portfolio (HNI or UHNI)",
      "Retirement planning, retiring within 10 years",
      "Advice as an NRI",
      "Ongoing advice and reviews",
      "Something else"
    ],
    messageLimit: 600,
    submitLabel: "Request a consultation",
    privacyNote: "We use these details only to respond to your request.",
    success: {
      title: "Thank you. We have your request.",
      description: "The Artha Advisory team will contact you to understand your needs, and let you know if we can serve them."
    }
  },
  about: {
    title: "Artha Advisory, the firm behind Make My Plan.",
    paragraphs: [
      "Artha, in Sanskrit, means wealth with purpose: money that serves the life you want to live.",
      "Artha Advisory is an investment advisory firm registered with the Securities and Exchange Board of India (Reg. No. INA000022251) and enlisted with BSE (Enlistment No. 2479). We are paid only by the fees our clients pay us, never by commissions.",
      "Make My Plan is our product for people starting out. It follows our documented process: risk profiling under our Client Risk Profiling Process, insurance needs from our Advice Logic, an emergency fund, and model portfolios from our Investment thesis, which we review every quarter."
    ],
    officers: [
      {
        title: "Preetam Mohanty",
        description: "Principal Officer and Customer Care"
      },
      {
        title: "Subhalaxmi Raul",
        description: "Compliance Officer"
      }
    ]
  },
  disclosures: {
    title: "SEBI disclosures and grievance redressal.",
    intro: "The information SEBI asks every registered investment adviser to publish, so you can check who we are and know what to do if something goes wrong.",
    contacts: {
      title: "Grievance redressal contacts",
      introHtml: "These details help you approach us directly before filing a complaint with SEBI. See the <a href=\"https://www.bseindia.com/markets/MarketInfo/DispNewNoticesCirculars.aspx?page=20241209-41\" target=\"_blank\" rel=\"noopener\">BSE notice</a> for more.",
      columns: [
        "Designation",
        "Contact person",
        "Phone",
        "Email",
        "Working hours"
      ],
      rows: [
        {
          role: "Customer Care",
          name: "Preetam Mohanty",
          phone: {
            label: "+91 77357-36380",
            href: "tel:+917735736380"
          },
          email: {
            label: "contacts@arthaadvisoryia.com",
            href: "mailto:contacts@arthaadvisoryia.com"
          },
          hours: "Mon–Sat, 10 AM to 6 PM"
        },
        {
          role: "Compliance Officer",
          name: "Subhalaxmi Raul",
          phone: {
            label: "+91 76098-87077",
            href: "tel:+917609887077"
          },
          email: {
            label: "co@arthaadvisoryia.com",
            href: "mailto:co@arthaadvisoryia.com"
          },
          hours: "Mon–Sat, 10 AM to 6 PM"
        },
        {
          role: "Principal Officer",
          name: "Preetam Mohanty",
          phone: {
            label: "+91 77357-36380",
            href: "tel:+917735736380"
          },
          email: {
            label: "contacts@arthaadvisoryia.com",
            href: "mailto:contacts@arthaadvisoryia.com"
          },
          hours: "Mon–Sat, 10 AM to 6 PM"
        }
      ],
      office: "Registered office: Plot no. 604/2205/6799 & 603/2208/6800, At-Amalapada, Old Bus Stand, Angul, Bhubaneswar, Odisha, 759122"
    },
    escalation: {
      title: "How to escalate a complaint",
      steps: [
        {
          title: "Write to us first",
          descriptionHtml: "Email <a href=\"mailto:contacts@arthaadvisoryia.com\">contacts@arthaadvisoryia.com</a> or call our grievance officer. We aim to resolve every grievance within 21 working days of receiving it."
        },
        {
          title: "SEBI SCORES",
          descriptionHtml: "If it is not resolved in time, lodge it on <a href=\"https://scores.sebi.gov.in\" target=\"_blank\" rel=\"noopener\">scores.sebi.gov.in</a>. It is reviewed first by the IAASB and then by SEBI."
        },
        {
          title: "Online Dispute Resolution",
          descriptionHtml: "If you are still not satisfied, seek online conciliation or arbitration on the <a href=\"https://smartodr.in\" target=\"_blank\" rel=\"noopener\">SMART ODR portal</a>."
        }
      ],
      physicalComplaints: "Physical complaints can be sent to the Office of Investor Assistance and Education, Securities and Exchange Board of India, SEBI Bhavan, Plot No. C4-A, ‘G’ Block, Bandra-Kurla Complex, Bandra (E), Mumbai 400 051."
    },
    charter: {
      title: "Investor charter for investment advisers",
      introHtml: "A summary of the charter SEBI requires investment advisers to share with every client. See SEBI’s <a href=\"https://investor.sebi.gov.in/investment_advisor.html\" target=\"_blank\" rel=\"noopener\">investor pages on investment advisers</a> for the full text.",
      items: [
        {
          title: "Vision and mission",
          paragraphsHtml: [
            "<b>Vision:</b> Invest with knowledge and safety.",
            "<b>Mission:</b> Every investor should be able to choose investment products that suit their needs, manage and monitor them to meet their goals, access reports and enjoy financial wellness."
          ]
        },
        {
          title: "What an investment adviser does for you",
          paragraphsHtml: [],
          itemsHtml: [
            "Signs a written agreement with you covering fees, conflicts of interest and confidentiality",
            "Profiles your risk without bias and checks that advice suits you",
            "Completes your KYC and shares the agreement during onboarding",
            "Discloses its business, affiliations, compensation, conflicts and use of AI tools",
            "Gives suitable, honest advice and discloses material facts",
            "Cautions you about complex or high-risk products",
            "Keeps your information confidential and keeps to service timelines",
            "Does not discriminate among clients using the same services",
            "Employs qualified, certified staff and deals with you only through official numbers",
            "Keeps records of advice and follows the advertisement code",
            "Has an annual audit and publishes complaint status and registration details on its website"
          ],
          ordered: false
        },
        {
          title: "Your rights as an investor",
          paragraphsHtml: [],
          itemsHtml: [
            "Privacy and confidentiality",
            "Transparent practices",
            "Fair and equitable treatment",
            "Adequate information",
            "Initial and continuing disclosure",
            "Fair and true advertising",
            "Awareness of service parameters and turnaround times",
            "To be informed of the timeline for each service",
            "To be heard and get satisfactory grievance redressal",
            "Suitable financial products",
            "To exit from a product or service",
            "Clear guidance and caution notices for complex or high-risk products",
            "Additional protection for vulnerable consumers",
            "To give feedback on products and services",
            "Protection from coercive, unfair or one-sided clauses in agreements"
          ],
          ordered: true
        },
        {
          title: "Do’s for investors",
          paragraphsHtml: [],
          itemsHtml: [
            "Deal only with SEBI registered investment advisers",
            "Check the adviser’s registration certificate and SEBI registration number",
            "Pay advisory fees only through banking channels and keep signed receipts",
            "Insist on risk profiling before accepting advice",
            "Ask questions and clear your doubts before acting",
            "Weigh risk, return and liquidity before investing",
            "Insist on written, signed terms",
            "Stay vigilant in your transactions",
            "Approach the right authority for grievances",
            "Report any adviser who promises assured or guaranteed returns",
            "Know your right to exit, to seek guidance and to give feedback",
            "Know that clauses contrary to regulations do not bind you"
          ],
          ordered: false
        },
        {
          title: "Don’ts for investors",
          paragraphsHtml: [],
          itemsHtml: [
            "Don’t act on stock tips presented as advice",
            "Don’t give money for investment to the adviser",
            "Don’t believe promises of assured or high returns",
            "Don’t act on advertisements or market rumours",
            "Don’t act only on calls or messages from advisers, or because of repeated calls",
            "Don’t accept incentives or gifts",
            "Don’t invest in anything that does not match your goals or risk appetite",
            "Don’t share trading, demat or bank account credentials with the adviser"
          ],
          ordered: false
        }
      ]
    },
    complaints: {
      title: "Complaint data",
      intro: "Published every month, by the 7th of the following month, in the format SEBI prescribes.",
      headings: [
        "Sr. no.",
        "Received from",
        "Pending at the end of last month",
        "Received",
        "Resolved*",
        "Total pending#",
        "Pending more than 3 months",
        "Average resolution time^ (days)"
      ],
      sources: [
        "Directly from investors",
        "SEBI (SCORES)",
        "Other sources (if any)"
      ],
      totalLabel: "Grand total",
      captionPrefix: "Data for the month ending ",
      pendingNote: "This month’s figures will be published here by the 7th of the month.",
      footnote: "* Includes complaints of previous months resolved in the current month. # Includes complaints pending as on the last day of the month. ^ Total days taken to resolve each complaint in the month, divided by the number of complaints resolved in the month.",
      impersonationPrefix: "Complaints received during the month against the IA due to impersonation by another entity: "
    },
    legal: {
      title: "Disclaimer and disclosure to clients",
      warning: "Investment in securities market are subject to market risks. Read all the related documents carefully before investing.",
      paragraphs: [
        "Registration granted by SEBI, enlistment with IAASB and certification from NISM in no way guarantee performance of the IA or provide any assurance of returns to investors.",
        "Insurance products, and our advice on them, are not under the regulatory purview of SEBI. No recourse is available with SEBI for grievances related to them.",
        "Artha Advisory does not receive any commission, directly or indirectly, on any insurance or investment product you buy, and has no arrangement with any product provider. You are free to implement our advice through any mode or platform.",
        "Make My Plan is a one-time service based on the information you provide as on the report date. Artha Advisory does not monitor or update the plan after delivering it. Model portfolios and recommended insurance plans are reviewed every quarter and are shown as on the report date.",
        "Artha Advisory does not handle client funds or securities, and will never ask you to transfer money to any account other than through the secure payment step for its advisory fee."
      ],
      registration: [
        {
          title: "Investment adviser",
          lines: [
            "Artha Advisory (Non-Individual)",
            "SEBI Reg. No. INA000022251",
            "BSE Enlistment No. 2479"
          ]
        },
        {
          title: "Principal Officer",
          lines: [
            "Preetam Mohanty",
            "+91 77357-36380",
            "contacts@arthaadvisoryia.com"
          ]
        },
        {
          title: "Compliance Officer",
          lines: [
            "Subhalaxmi Raul",
            "+91 76098-87077",
            "co@arthaadvisoryia.com"
          ]
        }
      ]
    },
    references: {
      title: "SEBI references",
      links: [
        {
          label: "Master circular for investment advisers",
          href: "https://www.sebi.gov.in/legal/master-circulars/jun-2025/master-circular-for-investment-advisers_94821.html",
          newTab: true
        },
        {
          label: "FAQs on SEBI registered investment advisers",
          href: "https://www.sebi.gov.in/sebi_data/faqfiles/aug-2025/1755174193178.pdf",
          newTab: true
        },
        {
          label: "Understanding investment advisers",
          href: "https://investor.sebi.gov.in/investment_advisor.html",
          newTab: true
        },
        {
          label: "SEBI SCORES",
          href: "https://scores.sebi.gov.in",
          newTab: true
        },
        {
          label: "SMART ODR portal",
          href: "https://smartodr.in",
          newTab: true
        },
        {
          label: "BSE notice on IA grievance details",
          href: "https://www.bseindia.com/markets/MarketInfo/DispNewNoticesCirculars.aspx?page=20241209-41",
          newTab: true
        }
      ]
    }
  }
} as const;

export const CHROME = {
  brand: {
    name: "Make My Plan",
    tag: "MMP",
    subtitle: "A product of Artha Advisory"
  },
  skipLabel: "Skip to main content",
  utilityRegistration: [
    "SEBI registered investment adviser",
    "Reg. No. INA000022251",
    "BSE Enlistment No. 2479"
  ],
  displayLabel: "Text size",
  displaySizes: [
    {
      value: "0",
      label: "A",
      ariaLabel: "Default text size"
    },
    {
      value: "1",
      label: "A+",
      ariaLabel: "Larger text"
    },
    {
      value: "2",
      label: "A++",
      ariaLabel: "Largest text"
    }
  ],
  themeLabel: "Dark mode",
  navLabel: "Main",
  menuLabel: "Menu",
  navLinks: [
    {
      label: "Who it’s for",
      href: "#for-you"
    },
    {
      label: "What you get",
      href: "#receive"
    },
    {
      label: "How advice works",
      href: "#advice"
    },
    {
      label: "Steps",
      href: "#how"
    },
    {
      label: "Pricing",
      href: "#pricing"
    },
    {
      label: "FAQs",
      href: "#faqs"
    },
    {
      label: "Disclosures",
      href: "#disclosures"
    }
  ],
  menuCta: {
    label: "Make my plan",
    href: "/apply",
    trackPlacement: "menu"
  },
  headerCta: {
    label: "Make my plan",
    href: "/apply",
    trackPlacement: "header"
  }
} as const;

export const FOOTER = {
  intro: "A low-cost, one-time financial plan for people starting out on their investing and financial planning journey.",
  cta: {
    label: "Make my plan",
    href: "/apply",
    trackPlacement: "footer"
  },
  contactHeading: "Contact",
  contactLinks: [
    {
      label: "+91 77357-36380",
      href: "tel:+917735736380"
    },
    {
      label: "contacts@arthaadvisoryia.com",
      href: "mailto:contacts@arthaadvisoryia.com"
    },
    {
      label: "www.arthaadvisoryia.com",
      href: "https://www.arthaadvisoryia.com"
    }
  ],
  officeHours: "Mon–Sat, 10 AM to 6 PM",
  address: "Plot no. 604/2205/6799 & 603/2208/6800, At-Amalapada, Old Bus Stand, Angul, Bhubaneswar, Odisha, 759122",
  exploreHeading: "Explore",
  exploreLinks: [
    {
      label: "Who it’s for",
      href: "#for-you"
    },
    {
      label: "What you get",
      href: "#receive"
    },
    {
      label: "How advice works",
      href: "#advice"
    },
    {
      label: "Steps",
      href: "#how"
    },
    {
      label: "Putting it into action",
      href: "#action"
    },
    {
      label: "Pricing",
      href: "#pricing"
    },
    {
      label: "FAQs",
      href: "#faqs"
    },
    {
      label: "One-on-one advice",
      href: "#consult"
    },
    {
      label: "About Artha Advisory",
      href: "#about"
    }
  ],
  regulatoryHeading: "Regulatory",
  regulatoryLinks: [
    {
      label: "SEBI disclosures",
      href: "#disclosures"
    },
    {
      label: "Investor charter",
      href: "#disclosures"
    },
    {
      label: "Complaint data",
      href: "#cmpTbl"
    },
    {
      label: "SEBI SCORES",
      href: "https://scores.sebi.gov.in",
      newTab: true
    },
    {
      label: "SMART ODR portal",
      href: "https://smartodr.in",
      newTab: true
    },
    {
      label: "Understanding investment advisers",
      href: "https://investor.sebi.gov.in/investment_advisor.html",
      newTab: true
    }
  ],
  warning: "Investment in securities market are subject to market risks. Read all the related documents carefully before investing.",
  disclosure: "Registration granted by SEBI, enlistment with IAASB and certification from NISM in no way guarantee performance of the IA or provide any assurance of returns to investors. Artha Advisory is a SEBI registered investment adviser, Reg. No. INA000022251, BSE Enlistment No. 2479. Insurance products are not under the regulatory purview of SEBI.",
  accessibilityHtml: "Accessibility: we aim to meet WCAG 2.1 Level AA. Use the text size and dark mode controls at the top of the page. To report a barrier, email <a href=\"mailto:contacts@arthaadvisoryia.com\">contacts@arthaadvisoryia.com</a>.",
  copyright: "Artha Advisory. Make My Plan (MMP) is a product of Artha Advisory."
} as const;
