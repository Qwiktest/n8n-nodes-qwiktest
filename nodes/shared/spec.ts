// Generated from the Qwiktest no-code spec. Do not edit by hand.
/* eslint-disable */
export const SPEC = {
  "name": "Qwiktest",
  "version": "1.0.0",
  "base_url": "https://open.qwiktest.in",
  "docs_url": "https://qwiktest.in/developers",
  "support": "support@qwiktest.in",
  "description": "Online tests and exams for institutes, coaching centres and educators: enrol students, sign them in with one link, and get results the moment they submit.",
  "auth": {
    "field": {
      "key": "api_key",
      "label": "API key",
      "help": "Qwiktest → Developers → API keys → New key. Live keys (qt_live_…) need Pro or above; sandbox keys (qt_test_…) work on every plan and see only the sample tests."
    },
    "test": {
      "method": "GET",
      "path": "/v1/me"
    },
    "label": {
      "workspace": "workspace.name",
      "mode": "key.mode",
      "keyName": "key.name"
    },
    "header": "Authorization: Bearer <api_key>",
    "sample": {
      "key": {
        "id": "key_5m7p9r1t3v5x7z9b1d3f5h7k9m1p3r5t",
        "key_id": "a1b2c3d4e5f6g7h8",
        "name": "Production server",
        "mode": "live",
        "scopes": [
          "tests:read",
          "launch:write",
          "attempts:read"
        ],
        "expires_at": "2027-11-24T00:00:00.000Z"
      },
      "workspace": {
        "name": "Daily Mock Test"
      },
      "limits": {
        "requests_per_minute": 300,
        "launches_per_minute": 120,
        "requests_monthly": 200000
      }
    }
  },
  "webhook": {
    "subscribe": {
      "method": "POST",
      "path": "/v1/webhook-endpoints",
      "body": {
        "url": "<hook url>",
        "events": [
          "<event type>"
        ],
        "include_contact": "<optional boolean>"
      },
      "idFrom": "endpoint_id",
      "secretFrom": "secret"
    },
    "unsubscribe": {
      "method": "DELETE",
      "path": "/v1/webhook-endpoints/{endpoint_id}"
    },
    "sample": {
      "method": "GET",
      "path": "/v1/events/samples/{type}"
    },
    "poll": {
      "method": "GET",
      "path": "/v1/events",
      "query": {
        "type": "<event type>",
        "limit": 3
      },
      "list": "data"
    },
    "signatureHeader": "Qwiktest-Signature",
    "hookDomains": {
      "zapier": "zapier.com",
      "make": "make.com",
      "pabbly": "pabbly.com",
      "n8n": "your n8n domain (https only)"
    },
    "created_sample": {
      "endpoint_id": "whk_7n9p1r3t5v7x9z1b3d5f7h9k1m3p5r7t",
      "url": "https://dailymocktest.in/api/qwiktest/webhooks",
      "mode": "live",
      "events": [
        "attempt.submitted",
        "order.paid"
      ],
      "include_answers": false,
      "include_contact": false,
      "status": "active",
      "failure_streak": 0,
      "created_at": "2026-12-22T09:00:00.000Z",
      "last_delivery": null,
      "secret": "whsec_…"
    }
  },
  "dynamic": {
    "tests": {
      "op": "tests.list",
      "path": "/v1/tests",
      "query": {
        "limit": 100
      },
      "list": "data",
      "value": "test_id",
      "label": "name",
      "sample": {
        "data": [
          {
            "test_id": "tst_6k2m9q4x8b1n7c3v5z0w2r4t6y8u0p1s",
            "name": "SSC CGL Full Mock 11",
            "status": "published",
            "sandbox": false,
            "duration_minutes": 60,
            "total_questions": 100,
            "updated_at": "2026-11-24T09:12:44.000Z"
          }
        ],
        "next_cursor": "WzE3NjQwNjYzNjQwMDAsInRzdF82azJtIl0.c2lnbmVkX2N1cnNvcl90YWc"
      }
    },
    "series": {
      "op": "series.list",
      "path": "/v1/series",
      "query": {},
      "list": "data",
      "value": "series_id",
      "label": "name",
      "sample": {
        "data": [
          {
            "series_id": "ser_1f3h5k7m9p1r3t5v7x9z1b3d5f7h9k1m",
            "name": "SSC CGL 2027 test series",
            "status": "live",
            "access": "private",
            "tests": 1,
            "created_at": "2026-12-01T06:00:00.000Z",
            "updated_at": "2026-12-20T06:00:00.000Z"
          }
        ],
        "next_cursor": null
      }
    },
    "groups": {
      "op": "groups.list",
      "path": "/v1/groups",
      "query": {},
      "list": "data",
      "value": "group_id",
      "label": "name",
      "sample": {
        "data": [
          {
            "group_id": "grp_2c4e6g8j0l2n4q6s8u0w2y4a6c8e0g2j",
            "name": "SSC 2027 batch A",
            "color": "blue",
            "students": 128,
            "created_at": "2026-12-01T06:00:00.000Z"
          }
        ],
        "next_cursor": null
      }
    }
  },
  "contact_help": "Adds the student's name, email and phone to each event. Needs the key scope students:contact.",
  "triggers": [
    {
      "key": "attempt_submitted",
      "event": "attempt.submitted",
      "noun": "Result",
      "label": "Test Submitted (New Result)",
      "description": "Triggers when a student finishes a test: score, sections, rank and a single-use result link.",
      "contact": true,
      "important": true,
      "help": "A student finished (pressed Submit, time ran out, or closed by the server). Event type attempt.submitted.",
      "sample": {
        "id": "evt_00000000000000000000000000000000",
        "type": "attempt.submitted",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "attempt_id": "att_00000000000000000000000000000001",
          "attempt_number": 1,
          "status": "submitted",
          "external_user_id": "user_1042",
          "external_ref": "order_5521",
          "candidate_id": "cnd_00000000000000000000000000000001",
          "test_id": "tst_00000000000000000000000000000001",
          "started_at": "2026-12-22T09:30:00.000Z",
          "submitted_at": "2026-12-22T10:30:00.000Z",
          "submit_reason": "manual",
          "time_used_seconds": 3540,
          "score": 62,
          "max_score": 100,
          "correct": 17,
          "wrong": 4,
          "skipped": 4,
          "sections": [
            {
              "name": "Physics",
              "score": 62,
              "max": 100,
              "correct": 17,
              "wrong": 4,
              "skipped": 4,
              "time_seconds": 3540
            }
          ],
          "questions": [
            {
              "q_no": 1,
              "section": "Physics",
              "topic": "Physics · Kinematics",
              "difficulty": "medium",
              "result": "correct",
              "marks": 4,
              "time_seconds": 95
            }
          ],
          "rank": 12,
          "total_candidates": 140,
          "percentile": 92.1,
          "batch_percentile": 91.4,
          "percentile_style": "standard",
          "rank_provisional": true,
          "counted": true,
          "metadata": {
            "student": {
              "crm_id": "L-2231"
            },
            "launch": {
              "batch": "jee-2027"
            }
          },
          "result_url": "https://your-institute.qwiktest.in/launch/sample"
        }
      },
      "sample_with_contact": {
        "id": "evt_00000000000000000000000000000000",
        "type": "attempt.submitted",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "attempt_id": "att_00000000000000000000000000000001",
          "attempt_number": 1,
          "status": "submitted",
          "external_user_id": "user_1042",
          "external_ref": "order_5521",
          "candidate_id": "cnd_00000000000000000000000000000001",
          "test_id": "tst_00000000000000000000000000000001",
          "started_at": "2026-12-22T09:30:00.000Z",
          "submitted_at": "2026-12-22T10:30:00.000Z",
          "submit_reason": "manual",
          "time_used_seconds": 3540,
          "score": 62,
          "max_score": 100,
          "correct": 17,
          "wrong": 4,
          "skipped": 4,
          "sections": [
            {
              "name": "Physics",
              "score": 62,
              "max": 100,
              "correct": 17,
              "wrong": 4,
              "skipped": 4,
              "time_seconds": 3540
            }
          ],
          "questions": [
            {
              "q_no": 1,
              "section": "Physics",
              "topic": "Physics · Kinematics",
              "difficulty": "medium",
              "result": "correct",
              "marks": 4,
              "time_seconds": 95
            }
          ],
          "rank": 12,
          "total_candidates": 140,
          "percentile": 92.1,
          "batch_percentile": 91.4,
          "percentile_style": "standard",
          "rank_provisional": true,
          "counted": true,
          "metadata": {
            "student": {
              "crm_id": "L-2231"
            },
            "launch": {
              "batch": "jee-2027"
            }
          },
          "result_url": "https://your-institute.qwiktest.in/launch/sample",
          "student": {
            "name": "Asha Verma",
            "email": "asha@example.com"
          }
        }
      }
    },
    {
      "key": "results_released",
      "event": "results.released",
      "noun": "Release",
      "label": "Results Released",
      "description": "Triggers when a test's results are shown to its students.",
      "contact": false,
      "important": true,
      "help": "A test's results were shown to its students. Event type results.released.",
      "sample": {
        "id": "evt_00000000000000000000000000000000",
        "type": "results.released",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "test_id": "tst_00000000000000000000000000000001",
          "name": "JEE Main Mock Test 7",
          "visibility": "full_review",
          "sandbox": false,
          "at": "2026-12-22T10:30:00.000Z"
        }
      },
      "sample_with_contact": null
    },
    {
      "key": "enrollment_created",
      "event": "enrollment.created",
      "noun": "Enrolment",
      "label": "New Enrolment",
      "description": "Triggers when a student gets a place on a test or a private test series.",
      "contact": true,
      "important": true,
      "help": "A student was given a place on a test or a private test series. Event type enrollment.created.",
      "sample": {
        "id": "evt_00000000000000000000000000000000",
        "type": "enrollment.created",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "enrollment_id": "enr_00000000000000000000000000000001",
          "test_id": "tst_00000000000000000000000000000001",
          "series_id": null,
          "student_id": "cnd_00000000000000000000000000000001",
          "external_user_id": "user_1042",
          "source": "api",
          "at": "2026-12-22T10:30:00.000Z",
          "metadata": {
            "student": {
              "crm_id": "L-2231"
            },
            "enrollment": {
              "order": "5521"
            }
          }
        }
      },
      "sample_with_contact": {
        "id": "evt_00000000000000000000000000000000",
        "type": "enrollment.created",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "enrollment_id": "enr_00000000000000000000000000000001",
          "test_id": "tst_00000000000000000000000000000001",
          "series_id": null,
          "student_id": "cnd_00000000000000000000000000000001",
          "external_user_id": "user_1042",
          "source": "api",
          "at": "2026-12-22T10:30:00.000Z",
          "metadata": {
            "student": {
              "crm_id": "L-2231"
            },
            "enrollment": {
              "order": "5521"
            }
          },
          "student": {
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210"
          }
        }
      }
    },
    {
      "key": "form_submitted",
      "event": "form.submitted",
      "noun": "Registration",
      "label": "New Form Registration",
      "description": "Triggers when someone registers through one of your registration forms.",
      "contact": true,
      "important": true,
      "help": "Someone registered through one of your registration forms. Event type form.submitted.",
      "sample": {
        "id": "evt_00000000000000000000000000000000",
        "type": "form.submitted",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "form_id": "frm_00000000000000000000000000000001",
          "submission_id": "sub_00000000000000000000000000000001",
          "registration_number": "REG-0042",
          "student_id": "cnd_00000000000000000000000000000001",
          "external_user_id": null,
          "test_ids": [
            "tst_00000000000000000000000000000001"
          ],
          "series_id": null,
          "source": "instagram",
          "email_verified": true,
          "answers": {
            "class": "Class 12",
            "city": "Jaipur"
          },
          "at": "2026-12-22T10:30:00.000Z"
        }
      },
      "sample_with_contact": {
        "id": "evt_00000000000000000000000000000000",
        "type": "form.submitted",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "form_id": "frm_00000000000000000000000000000001",
          "submission_id": "sub_00000000000000000000000000000001",
          "registration_number": "REG-0042",
          "student_id": "cnd_00000000000000000000000000000001",
          "external_user_id": null,
          "test_ids": [
            "tst_00000000000000000000000000000001"
          ],
          "series_id": null,
          "source": "instagram",
          "email_verified": true,
          "answers": {
            "class": "Class 12",
            "city": "Jaipur",
            "parent_phone": "+91 98290 11122"
          },
          "at": "2026-12-22T10:30:00.000Z",
          "student": {
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210"
          }
        }
      }
    },
    {
      "key": "order_paid",
      "event": "order.paid",
      "noun": "Order",
      "label": "Store Order Paid",
      "description": "Triggers when an order in your Qwiktest store is paid.",
      "contact": true,
      "important": true,
      "help": "A store order was paid. Event type order.paid.",
      "sample": {
        "id": "evt_00000000000000000000000000000000",
        "type": "order.paid",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "order_id": "ord_00000000000000000000000000000001",
          "status": "paid",
          "amount": 49900,
          "refunded_amount": 0,
          "currency": "INR",
          "products": [
            {
              "product_id": "prd_00000000000000000000000000000001",
              "title": "NEET Full Mock Test Series",
              "amount": 49900
            }
          ],
          "buyer_id": "cnd_00000000000000000000000000000001",
          "external_user_id": null,
          "paid_at": "2026-12-22T10:30:00.000Z",
          "at": "2026-12-22T10:30:00.000Z"
        }
      },
      "sample_with_contact": {
        "id": "evt_00000000000000000000000000000000",
        "type": "order.paid",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "order_id": "ord_00000000000000000000000000000001",
          "status": "paid",
          "amount": 49900,
          "refunded_amount": 0,
          "currency": "INR",
          "products": [
            {
              "product_id": "prd_00000000000000000000000000000001",
              "title": "NEET Full Mock Test Series",
              "amount": 49900
            }
          ],
          "buyer_id": "cnd_00000000000000000000000000000001",
          "external_user_id": null,
          "paid_at": "2026-12-22T10:30:00.000Z",
          "at": "2026-12-22T10:30:00.000Z",
          "buyer": {
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210"
          }
        }
      }
    },
    {
      "key": "attempt_started",
      "event": "attempt.started",
      "noun": "Attempt",
      "label": "Test Started",
      "description": "Triggers when a student starts a test.",
      "contact": true,
      "help": "A student started a test. Event type attempt.started.",
      "sample": {
        "id": "evt_00000000000000000000000000000000",
        "type": "attempt.started",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "attempt_id": "att_00000000000000000000000000000001",
          "attempt_number": 1,
          "status": "in_progress",
          "external_user_id": "user_1042",
          "external_ref": "order_5521",
          "candidate_id": "cnd_00000000000000000000000000000001",
          "test_id": "tst_00000000000000000000000000000001",
          "started_at": "2026-12-22T09:30:00.000Z",
          "submitted_at": null,
          "submit_reason": null,
          "time_used_seconds": null,
          "score": null,
          "max_score": null,
          "correct": 0,
          "wrong": 0,
          "skipped": 0,
          "sections": [],
          "questions": [],
          "rank": null,
          "total_candidates": 0,
          "percentile": null,
          "batch_percentile": null,
          "percentile_style": "standard",
          "rank_provisional": false,
          "counted": false,
          "metadata": {
            "student": {
              "crm_id": "L-2231"
            },
            "launch": {
              "batch": "jee-2027"
            }
          }
        }
      },
      "sample_with_contact": {
        "id": "evt_00000000000000000000000000000000",
        "type": "attempt.started",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "attempt_id": "att_00000000000000000000000000000001",
          "attempt_number": 1,
          "status": "in_progress",
          "external_user_id": "user_1042",
          "external_ref": "order_5521",
          "candidate_id": "cnd_00000000000000000000000000000001",
          "test_id": "tst_00000000000000000000000000000001",
          "started_at": "2026-12-22T09:30:00.000Z",
          "submitted_at": null,
          "submit_reason": null,
          "time_used_seconds": null,
          "score": null,
          "max_score": null,
          "correct": 0,
          "wrong": 0,
          "skipped": 0,
          "sections": [],
          "questions": [],
          "rank": null,
          "total_candidates": 0,
          "percentile": null,
          "batch_percentile": null,
          "percentile_style": "standard",
          "rank_provisional": false,
          "counted": false,
          "metadata": {
            "student": {
              "crm_id": "L-2231"
            },
            "launch": {
              "batch": "jee-2027"
            }
          },
          "student": {
            "name": "Asha Verma",
            "email": "asha@example.com"
          }
        }
      }
    },
    {
      "key": "certificate_issued",
      "event": "certificate.issued",
      "noun": "Certificate",
      "label": "Certificate Issued",
      "description": "Triggers when a student's certificate is made (with its public check link).",
      "contact": true,
      "help": "A student's certificate was made. Event type certificate.issued.",
      "sample": {
        "id": "evt_00000000000000000000000000000000",
        "type": "certificate.issued",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "test_id": "tst_00000000000000000000000000000001",
          "attempt_id": "att_00000000000000000000000000000001",
          "student_id": "cnd_00000000000000000000000000000001",
          "external_user_id": "user_1042",
          "kind": "achievement",
          "verify_url": "https://your-institute.qwiktest.in/certificate/ABCD2345EFGH",
          "at": "2026-12-22T10:30:00.000Z"
        }
      },
      "sample_with_contact": {
        "id": "evt_00000000000000000000000000000000",
        "type": "certificate.issued",
        "created": "2026-12-22T10:30:00.000Z",
        "mode": "live",
        "livemode": true,
        "data": {
          "test_id": "tst_00000000000000000000000000000001",
          "attempt_id": "att_00000000000000000000000000000001",
          "student_id": "cnd_00000000000000000000000000000001",
          "external_user_id": "user_1042",
          "kind": "achievement",
          "verify_url": "https://your-institute.qwiktest.in/certificate/ABCD2345EFGH",
          "at": "2026-12-22T10:30:00.000Z",
          "student": {
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210"
          }
        }
      }
    }
  ],
  "actions": [
    {
      "key": "enroll_student",
      "kind": "create",
      "noun": "Enrolment",
      "label": "Enrol Student",
      "description": "Gives a student a place on a test or a private test series (creates the student if new).",
      "op": "enrollments.create",
      "method": "POST",
      "path": "/v1/enrollments",
      "scope": "enrollments:write",
      "oneOf": [
        "test_id",
        "series_id"
      ],
      "exclusive": [
        "test_id",
        "series_id"
      ],
      "fields": [
        {
          "key": "test_id",
          "label": "Test",
          "type": "string",
          "dynamic": "tests",
          "required": false,
          "help": "The test. Choose a test OR a test series.",
          "to": "body:test_id",
          "example": "tst_00000000000000000000000000000001"
        },
        {
          "key": "series_id",
          "label": "Test series",
          "type": "string",
          "dynamic": "series",
          "help": "A private test series: the student gets every test in it.",
          "to": "body:series_id",
          "example": "ser_00000000000000000000000000000001"
        },
        {
          "key": "name",
          "label": "Student name",
          "type": "string",
          "required": true,
          "help": "Shown on the test and in results.",
          "to": "body:students.0.name",
          "example": "Asha Verma"
        },
        {
          "key": "email",
          "label": "Student email",
          "type": "email",
          "required": true,
          "help": "The student signs in with this email.",
          "to": "body:students.0.email",
          "example": "asha@example.com"
        },
        {
          "key": "phone",
          "label": "Mobile number",
          "type": "string",
          "help": "Optional. +91 numbers are saved on the student (they can sign in with it).",
          "to": "body:students.0.phone",
          "example": "+91 98765 43210"
        },
        {
          "key": "external_user_id",
          "label": "Your student id",
          "type": "string",
          "help": "Your own id for the student (1–128 of A–Z a–z 0–9 _ . : @ -), e.g. your CRM or website user id. The same id is always the same student.",
          "to": "body:students.0.external_user_id",
          "example": "user_1042"
        },
        {
          "key": "student_metadata",
          "label": "Student metadata",
          "type": "dict",
          "help": "Up to 20 keys of your own on the student (values ≤ 500 characters). Sent back in webhooks.",
          "to": "body:students.0.metadata",
          "example": {
            "crm_id": "L-2231"
          }
        },
        {
          "key": "metadata",
          "label": "Enrolment metadata",
          "type": "dict",
          "help": "Up to 20 keys on this enrolment, e.g. order id or batch. Sent back in webhooks.",
          "to": "body:metadata",
          "example": {
            "order": "5521"
          }
        },
        {
          "key": "notify",
          "label": "Email the invite",
          "type": "boolean",
          "default": false,
          "help": "Email the student their invite (uses email credits like the dashboard).",
          "to": "body:notify",
          "example": true
        }
      ],
      "output": {
        "kind": "item",
        "from": "data.0",
        "keep": [
          "created",
          "existing",
          "failed",
          "invited"
        ],
        "failIf": {
          "path": "data.0.status",
          "equals": "failed",
          "messageFrom": "data.0.error.message"
        }
      },
      "pending": false,
      "sample_reply": {
        "data": [
          {
            "index": 0,
            "status": "created",
            "enrollment_id": "enr_4k6m8p0r2t4v6x8z0b2d4f6h8k0m2p4r",
            "student_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
            "external_user_id": "6b015d67a840e7f7a58b885b"
          },
          {
            "index": 1,
            "status": "existing",
            "enrollment_id": "enr_9s1u3w5y7a9c1e3g5j7l9n1q3s5u7w9y",
            "student_id": "cnd_3f5h7k9m1p3r5t7v9x1z3b5d7f9h1k3m",
            "external_user_id": "6b015d67a840e7f7a58b885c"
          }
        ],
        "created": 1,
        "existing": 1,
        "failed": 0,
        "invited": 0
      },
      "sample_output": {
        "index": 0,
        "status": "created",
        "enrollment_id": "enr_4k6m8p0r2t4v6x8z0b2d4f6h8k0m2p4r",
        "student_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
        "external_user_id": "6b015d67a840e7f7a58b885b",
        "created": 1,
        "existing": 1,
        "failed": 0,
        "invited": 0
      },
      "cases": [
        {
          "name": "every field",
          "input": {
            "test_id": "tst_00000000000000000000000000000001",
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210",
            "external_user_id": "user_1042",
            "student_metadata": {
              "crm_id": "L-2231"
            },
            "metadata": {
              "order": "5521"
            },
            "notify": true
          },
          "request": {
            "method": "POST",
            "path": "/v1/enrollments",
            "query": {},
            "body": {
              "test_id": "tst_00000000000000000000000000000001",
              "students": [
                {
                  "name": "Asha Verma",
                  "email": "asha@example.com",
                  "phone": "+91 98765 43210",
                  "external_user_id": "user_1042",
                  "metadata": {
                    "crm_id": "L-2231"
                  }
                }
              ],
              "metadata": {
                "order": "5521"
              },
              "notify": true
            }
          }
        },
        {
          "name": "required only",
          "input": {
            "test_id": "tst_00000000000000000000000000000001",
            "name": "Asha Verma",
            "email": "asha@example.com"
          },
          "request": {
            "method": "POST",
            "path": "/v1/enrollments",
            "query": {},
            "body": {
              "test_id": "tst_00000000000000000000000000000001",
              "students": [
                {
                  "name": "Asha Verma",
                  "email": "asha@example.com"
                }
              ]
            }
          }
        },
        {
          "name": "every field as text",
          "input": {
            "test_id": "tst_00000000000000000000000000000001",
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210",
            "external_user_id": "user_1042",
            "student_metadata": "{\"crm_id\":\"L-2231\"}",
            "metadata": "{\"order\":\"5521\"}",
            "notify": "true"
          },
          "request": {
            "method": "POST",
            "path": "/v1/enrollments",
            "query": {},
            "body": {
              "test_id": "tst_00000000000000000000000000000001",
              "students": [
                {
                  "name": "Asha Verma",
                  "email": "asha@example.com",
                  "phone": "+91 98765 43210",
                  "external_user_id": "user_1042",
                  "metadata": {
                    "crm_id": "L-2231"
                  }
                }
              ],
              "metadata": {
                "order": "5521"
              },
              "notify": true
            }
          }
        },
        {
          "name": "with series_id",
          "input": {
            "name": "Asha Verma",
            "email": "asha@example.com",
            "series_id": "ser_00000000000000000000000000000001"
          },
          "request": {
            "method": "POST",
            "path": "/v1/enrollments",
            "query": {},
            "body": {
              "series_id": "ser_00000000000000000000000000000001",
              "students": [
                {
                  "name": "Asha Verma",
                  "email": "asha@example.com"
                }
              ]
            }
          }
        }
      ]
    },
    {
      "key": "create_login_link",
      "kind": "create",
      "noun": "Login Link",
      "label": "Create Login Link",
      "description": "Makes a single-use link that signs the student in (no password) and opens a test, a test series, or their My tests page. Ready for WhatsApp, SMS or email.",
      "op": "launches.create",
      "method": "POST",
      "path": "/v1/launches",
      "scope": "launch:write",
      "exclusive": [
        "test_id",
        "series_id"
      ],
      "fields": [
        {
          "key": "external_user_id",
          "label": "Your student id",
          "type": "string",
          "required": true,
          "help": "Your own id for the student (1–128 of A–Z a–z 0–9 _ . : @ -), e.g. your CRM or website user id. The same id is always the same student.",
          "to": "body:external_user_id",
          "example": "user_1042"
        },
        {
          "key": "name",
          "label": "Student name",
          "type": "string",
          "required": true,
          "help": "Shown on the test and in results.",
          "to": "body:name",
          "example": "Asha Verma"
        },
        {
          "key": "email",
          "label": "Student email",
          "type": "email",
          "required": true,
          "help": "The student's email.",
          "to": "body:email",
          "example": "asha@example.com"
        },
        {
          "key": "phone",
          "label": "Mobile number",
          "type": "string",
          "help": "Optional, up to 20 characters.",
          "to": "body:phone",
          "example": "+91 98765 43210"
        },
        {
          "key": "test_id",
          "label": "Test",
          "type": "string",
          "dynamic": "tests",
          "required": false,
          "help": "Open this test. Leave Test and Test series empty to open the student's My tests page.",
          "to": "body:test_id",
          "example": "tst_00000000000000000000000000000001"
        },
        {
          "key": "series_id",
          "label": "Test series",
          "type": "string",
          "dynamic": "series",
          "help": "Open this test series instead of one test.",
          "to": "body:series_id",
          "example": "ser_00000000000000000000000000000001"
        },
        {
          "key": "expires_in_seconds",
          "label": "Link valid for (seconds)",
          "type": "integer",
          "default": 86400,
          "help": "30 to 604800 (7 days). The link still works only once.",
          "to": "body:expires_in_seconds",
          "example": 86400
        },
        {
          "key": "return_url",
          "label": "Back-to-site address",
          "type": "string",
          "help": "https on one of your allowed domains: where the student goes back to after the test.",
          "to": "body:return_url",
          "example": "https://example.com/my-account"
        },
        {
          "key": "external_ref",
          "label": "Your reference",
          "type": "string",
          "help": "An order or booking id (A–Z a–z 0–9 _ . : -). Sent back on the attempt.",
          "to": "body:external_ref",
          "example": "order_5521"
        },
        {
          "key": "metadata",
          "label": "Metadata",
          "type": "dict",
          "help": "Up to 20 keys of your own, sent back in webhooks.",
          "to": "body:metadata",
          "example": {
            "batch": "jee-2027"
          }
        }
      ],
      "output": {
        "kind": "whole"
      },
      "pending": false,
      "sample_reply": {
        "launch_id": "lch_1a3c5e7g9j1l3n5p7r9t1v3x5z7b9d1f",
        "launch_url": "https://dailymocktest.qwiktest.in/launch/9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f",
        "expires_at": "2026-11-30T05:02:00.000Z",
        "test_id": "tst_6k2m9q4x8b1n7c3v5z0w2r4t6y8u0p1s",
        "series_id": null,
        "target": "test",
        "candidate_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
        "external_ref": "dmt_att_8f2c1"
      },
      "sample_output": {
        "launch_id": "lch_1a3c5e7g9j1l3n5p7r9t1v3x5z7b9d1f",
        "launch_url": "https://dailymocktest.qwiktest.in/launch/9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f",
        "expires_at": "2026-11-30T05:02:00.000Z",
        "test_id": "tst_6k2m9q4x8b1n7c3v5z0w2r4t6y8u0p1s",
        "series_id": null,
        "target": "test",
        "candidate_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
        "external_ref": "dmt_att_8f2c1"
      },
      "cases": [
        {
          "name": "every field",
          "input": {
            "external_user_id": "user_1042",
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210",
            "test_id": "tst_00000000000000000000000000000001",
            "expires_in_seconds": 86400,
            "return_url": "https://example.com/my-account",
            "external_ref": "order_5521",
            "metadata": {
              "batch": "jee-2027"
            }
          },
          "request": {
            "method": "POST",
            "path": "/v1/launches",
            "query": {},
            "body": {
              "external_user_id": "user_1042",
              "name": "Asha Verma",
              "email": "asha@example.com",
              "phone": "+91 98765 43210",
              "test_id": "tst_00000000000000000000000000000001",
              "expires_in_seconds": 86400,
              "return_url": "https://example.com/my-account",
              "external_ref": "order_5521",
              "metadata": {
                "batch": "jee-2027"
              }
            }
          }
        },
        {
          "name": "required only",
          "input": {
            "external_user_id": "user_1042",
            "name": "Asha Verma",
            "email": "asha@example.com"
          },
          "request": {
            "method": "POST",
            "path": "/v1/launches",
            "query": {},
            "body": {
              "external_user_id": "user_1042",
              "name": "Asha Verma",
              "email": "asha@example.com"
            }
          }
        },
        {
          "name": "every field as text",
          "input": {
            "external_user_id": "user_1042",
            "name": "Asha Verma",
            "email": "asha@example.com",
            "phone": "+91 98765 43210",
            "test_id": "tst_00000000000000000000000000000001",
            "expires_in_seconds": "86400",
            "return_url": "https://example.com/my-account",
            "external_ref": "order_5521",
            "metadata": "{\"batch\":\"jee-2027\"}"
          },
          "request": {
            "method": "POST",
            "path": "/v1/launches",
            "query": {},
            "body": {
              "external_user_id": "user_1042",
              "name": "Asha Verma",
              "email": "asha@example.com",
              "phone": "+91 98765 43210",
              "test_id": "tst_00000000000000000000000000000001",
              "expires_in_seconds": 86400,
              "return_url": "https://example.com/my-account",
              "external_ref": "order_5521",
              "metadata": {
                "batch": "jee-2027"
              }
            }
          }
        },
        {
          "name": "with series_id",
          "input": {
            "external_user_id": "user_1042",
            "name": "Asha Verma",
            "email": "asha@example.com",
            "series_id": "ser_00000000000000000000000000000001"
          },
          "request": {
            "method": "POST",
            "path": "/v1/launches",
            "query": {},
            "body": {
              "external_user_id": "user_1042",
              "name": "Asha Verma",
              "email": "asha@example.com",
              "series_id": "ser_00000000000000000000000000000001"
            }
          }
        }
      ]
    },
    {
      "key": "create_test_from_template",
      "kind": "create",
      "noun": "Test",
      "label": "Create Test From Template",
      "description": "Copies one of your tests (its sections, questions and settings) into a new test, with a new name and dates, and can publish it.",
      "op": "tests.create",
      "method": "POST",
      "path": "/v1/tests",
      "scope": "tests:write",
      "fields": [
        {
          "key": "copy_from",
          "label": "Test",
          "type": "string",
          "dynamic": "tests",
          "required": true,
          "help": "The test to copy (your template).",
          "to": "body:copy_from",
          "example": "tst_00000000000000000000000000000001"
        },
        {
          "key": "name",
          "label": "New test name",
          "type": "string",
          "required": true,
          "help": "The new test's name.",
          "to": "body:name",
          "example": "SSC CGL Mock 13"
        },
        {
          "key": "starts_at",
          "label": "Opens at",
          "type": "datetime",
          "help": "When students can start (leave empty: the template's setting).",
          "to": "body:starts_at",
          "example": "2026-12-28T04:30:00Z"
        },
        {
          "key": "ends_at",
          "label": "Closes at",
          "type": "datetime",
          "help": "When the test closes.",
          "to": "body:ends_at",
          "example": "2026-12-28T12:30:00Z"
        },
        {
          "key": "duration_minutes",
          "label": "Duration (minutes)",
          "type": "integer",
          "help": "1–600. Leave empty to keep the template's.",
          "to": "body:duration_minutes",
          "example": 60
        },
        {
          "key": "publish",
          "label": "Publish now",
          "type": "boolean",
          "default": false,
          "help": "Publish at once (counts against your live tests like the dashboard's Publish).",
          "to": "body:publish",
          "example": true
        },
        {
          "key": "expected_students",
          "label": "Students expected",
          "type": "string",
          "help": "Needed to publish: how many students will take it (planning only).",
          "to": "body:expected_students",
          "choices": [
            {
              "value": "under_100",
              "label": "Under 100"
            },
            {
              "value": "100_500",
              "label": "100 – 500"
            },
            {
              "value": "500_1000",
              "label": "500 – 1,000"
            },
            {
              "value": "1000_3000",
              "label": "1,000 – 3,000"
            },
            {
              "value": "3000_7000",
              "label": "3,000 – 7,000"
            },
            {
              "value": "7000_plus",
              "label": "7,000 or more"
            },
            {
              "value": "not_sure",
              "label": "Not sure"
            }
          ],
          "example": "100_500"
        },
        {
          "key": "metadata",
          "label": "Metadata",
          "type": "dict",
          "help": "Up to 20 keys of your own on the test.",
          "to": "body:metadata",
          "example": {
            "batch": "ssc-2027-a"
          }
        }
      ],
      "output": {
        "kind": "whole"
      },
      "pending": false,
      "sample_reply": {
        "test_id": "tst_6k2m9q4x8b1n7c3v5z0w2r4t6y8u0p1s",
        "name": "SSC CGL Full Mock 11",
        "status": "draft",
        "sandbox": false,
        "duration_minutes": 60,
        "timer": "whole_test",
        "total_questions": 100,
        "max_marks": 200,
        "negative_marking": 0.5,
        "negative_marking_varies": false,
        "attempts_allowed": 1,
        "starts_at": "2026-11-30T04:30:00.000Z",
        "ends_at": "2026-11-30T12:30:00.000Z",
        "sections": [
          {
            "name": "General Intelligence",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          },
          {
            "name": "General Awareness",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          },
          {
            "name": "Quantitative Aptitude",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          },
          {
            "name": "English Comprehension",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          }
        ],
        "updated_at": "2026-11-24T09:12:44.000Z",
        "settings": {
          "description": null,
          "marks_per_question": 2,
          "scoring": "per_question",
          "total_marks": 100,
          "multi_correct_marking": "exact",
          "shuffle_questions": false,
          "access": "exclusive",
          "results": "score_only",
          "show_leaderboard": true,
          "counted_attempt": "first",
          "instructions": null,
          "expected_students": "100_500",
          "proctoring": {
            "fullscreen": true,
            "block_copy_paste": true,
            "camera": false,
            "microphone": false,
            "ai_video": false,
            "ai_voice": false,
            "screen_share": false,
            "ai_strictness": "standard",
            "media_save": "off"
          }
        },
        "metadata": {
          "batch": "ssc-2027-a"
        }
      },
      "sample_output": {
        "test_id": "tst_6k2m9q4x8b1n7c3v5z0w2r4t6y8u0p1s",
        "name": "SSC CGL Full Mock 11",
        "status": "draft",
        "sandbox": false,
        "duration_minutes": 60,
        "timer": "whole_test",
        "total_questions": 100,
        "max_marks": 200,
        "negative_marking": 0.5,
        "negative_marking_varies": false,
        "attempts_allowed": 1,
        "starts_at": "2026-11-30T04:30:00.000Z",
        "ends_at": "2026-11-30T12:30:00.000Z",
        "sections": [
          {
            "name": "General Intelligence",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          },
          {
            "name": "General Awareness",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          },
          {
            "name": "Quantitative Aptitude",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          },
          {
            "name": "English Comprehension",
            "questions": 25,
            "counted_questions": 25,
            "marks": 50,
            "rule": "all",
            "answer_limit": null
          }
        ],
        "updated_at": "2026-11-24T09:12:44.000Z",
        "settings": {
          "description": null,
          "marks_per_question": 2,
          "scoring": "per_question",
          "total_marks": 100,
          "multi_correct_marking": "exact",
          "shuffle_questions": false,
          "access": "exclusive",
          "results": "score_only",
          "show_leaderboard": true,
          "counted_attempt": "first",
          "instructions": null,
          "expected_students": "100_500",
          "proctoring": {
            "fullscreen": true,
            "block_copy_paste": true,
            "camera": false,
            "microphone": false,
            "ai_video": false,
            "ai_voice": false,
            "screen_share": false,
            "ai_strictness": "standard",
            "media_save": "off"
          }
        },
        "metadata": {
          "batch": "ssc-2027-a"
        }
      },
      "cases": [
        {
          "name": "every field",
          "input": {
            "copy_from": "tst_00000000000000000000000000000001",
            "name": "SSC CGL Mock 13",
            "starts_at": "2026-12-28T04:30:00Z",
            "ends_at": "2026-12-28T12:30:00Z",
            "duration_minutes": 60,
            "publish": true,
            "expected_students": "100_500",
            "metadata": {
              "batch": "ssc-2027-a"
            }
          },
          "request": {
            "method": "POST",
            "path": "/v1/tests",
            "query": {},
            "body": {
              "copy_from": "tst_00000000000000000000000000000001",
              "name": "SSC CGL Mock 13",
              "starts_at": "2026-12-28T04:30:00Z",
              "ends_at": "2026-12-28T12:30:00Z",
              "duration_minutes": 60,
              "publish": true,
              "expected_students": "100_500",
              "metadata": {
                "batch": "ssc-2027-a"
              }
            }
          }
        },
        {
          "name": "required only",
          "input": {
            "copy_from": "tst_00000000000000000000000000000001",
            "name": "SSC CGL Mock 13"
          },
          "request": {
            "method": "POST",
            "path": "/v1/tests",
            "query": {},
            "body": {
              "copy_from": "tst_00000000000000000000000000000001",
              "name": "SSC CGL Mock 13"
            }
          }
        },
        {
          "name": "every field as text",
          "input": {
            "copy_from": "tst_00000000000000000000000000000001",
            "name": "SSC CGL Mock 13",
            "starts_at": "2026-12-28T04:30:00Z",
            "ends_at": "2026-12-28T12:30:00Z",
            "duration_minutes": "60",
            "publish": "true",
            "expected_students": "100_500",
            "metadata": "{\"batch\":\"ssc-2027-a\"}"
          },
          "request": {
            "method": "POST",
            "path": "/v1/tests",
            "query": {},
            "body": {
              "copy_from": "tst_00000000000000000000000000000001",
              "name": "SSC CGL Mock 13",
              "starts_at": "2026-12-28T04:30:00Z",
              "ends_at": "2026-12-28T12:30:00Z",
              "duration_minutes": 60,
              "publish": true,
              "expected_students": "100_500",
              "metadata": {
                "batch": "ssc-2027-a"
              }
            }
          }
        }
      ]
    },
    {
      "key": "add_to_batch",
      "kind": "create",
      "noun": "Batch Member",
      "label": "Add Student to Batch",
      "description": "Adds a student to a batch (a group on the Candidates page). Enrol a whole batch from the dashboard or with Enrol Student.",
      "op": "groups.members.add",
      "method": "POST",
      "path": "/v1/groups/{group_id}/members",
      "scope": "candidates:write",
      "oneOf": [
        "external_user_id",
        "student_id"
      ],
      "fields": [
        {
          "key": "group_id",
          "label": "Batch",
          "type": "string",
          "dynamic": "groups",
          "required": true,
          "help": "The batch (group).",
          "to": "path:group_id",
          "example": "grp_00000000000000000000000000000001"
        },
        {
          "key": "external_user_id",
          "label": "Your student id",
          "type": "string",
          "help": "The student by your own id. Send this or the Qwiktest student id.",
          "to": "body:external_user_ids.0",
          "example": "user_1042"
        },
        {
          "key": "student_id",
          "label": "Qwiktest student id",
          "type": "string",
          "help": "cnd_… from a trigger or Find Student.",
          "to": "body:student_ids.0",
          "example": "cnd_00000000000000000000000000000001"
        }
      ],
      "output": {
        "kind": "whole"
      },
      "pending": false,
      "sample_reply": {
        "group_id": "grp_2c4e6g8j0l2n4q6s8u0w2y4a6c8e0g2j",
        "added": 2,
        "already": 0,
        "not_found": []
      },
      "sample_output": {
        "group_id": "grp_2c4e6g8j0l2n4q6s8u0w2y4a6c8e0g2j",
        "added": 2,
        "already": 0,
        "not_found": []
      },
      "cases": [
        {
          "name": "every field",
          "input": {
            "group_id": "grp_00000000000000000000000000000001",
            "external_user_id": "user_1042",
            "student_id": "cnd_00000000000000000000000000000001"
          },
          "request": {
            "method": "POST",
            "path": "/v1/groups/grp_00000000000000000000000000000001/members",
            "query": {},
            "body": {
              "external_user_ids": [
                "user_1042"
              ],
              "student_ids": [
                "cnd_00000000000000000000000000000001"
              ]
            }
          }
        },
        {
          "name": "required only",
          "input": {
            "group_id": "grp_00000000000000000000000000000001",
            "external_user_id": "user_1042"
          },
          "request": {
            "method": "POST",
            "path": "/v1/groups/grp_00000000000000000000000000000001/members",
            "query": {},
            "body": {
              "external_user_ids": [
                "user_1042"
              ]
            }
          }
        },
        {
          "name": "every field as text",
          "input": {
            "group_id": "grp_00000000000000000000000000000001",
            "external_user_id": "user_1042",
            "student_id": "cnd_00000000000000000000000000000001"
          },
          "request": {
            "method": "POST",
            "path": "/v1/groups/grp_00000000000000000000000000000001/members",
            "query": {},
            "body": {
              "external_user_ids": [
                "user_1042"
              ],
              "student_ids": [
                "cnd_00000000000000000000000000000001"
              ]
            }
          }
        }
      ]
    },
    {
      "key": "find_student",
      "kind": "search",
      "noun": "Student",
      "label": "Find Student",
      "description": "Finds a student by your own id or by email.",
      "op": "students.list",
      "method": "GET",
      "path": "/v1/students",
      "scope": "candidates:read",
      "oneOf": [
        "external_user_id",
        "email"
      ],
      "fields": [
        {
          "key": "external_user_id",
          "label": "Your student id",
          "type": "string",
          "help": "Your own id for the student (1–128 of A–Z a–z 0–9 _ . : @ -), e.g. your CRM or website user id. The same id is always the same student.",
          "to": "query:external_user_id",
          "example": "user_1042"
        },
        {
          "key": "email",
          "label": "Email",
          "type": "email",
          "help": "Search by email. Needs the key scope students:contact.",
          "to": "query:email",
          "example": "asha@example.com"
        }
      ],
      "fixed": {
        "query:limit": 10
      },
      "output": {
        "kind": "list",
        "from": "data"
      },
      "pending": false,
      "sample_reply": {
        "data": [
          {
            "student_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
            "external_user_id": "6b015d67a840e7f7a58b885b",
            "name": "Rahul Kumar",
            "email": "rahul@example.com",
            "phone": "9876543210",
            "group_ids": [
              "grp_2c4e6g8j0l2n4q6s8u0w2y4a6c8e0g2j"
            ],
            "metadata": {
              "batch": "SSC-2027-A"
            },
            "created_at": "2026-12-22T09:30:02.000Z"
          }
        ],
        "next_cursor": null
      },
      "sample_output": {
        "student_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
        "external_user_id": "6b015d67a840e7f7a58b885b",
        "name": "Rahul Kumar",
        "email": "rahul@example.com",
        "phone": "9876543210",
        "group_ids": [
          "grp_2c4e6g8j0l2n4q6s8u0w2y4a6c8e0g2j"
        ],
        "metadata": {
          "batch": "SSC-2027-A"
        },
        "created_at": "2026-12-22T09:30:02.000Z"
      },
      "cases": [
        {
          "name": "every field",
          "input": {
            "external_user_id": "user_1042",
            "email": "asha@example.com"
          },
          "request": {
            "method": "GET",
            "path": "/v1/students",
            "query": {
              "external_user_id": "user_1042",
              "email": "asha@example.com",
              "limit": 10
            },
            "body": null
          }
        },
        {
          "name": "required only",
          "input": {
            "external_user_id": "user_1042"
          },
          "request": {
            "method": "GET",
            "path": "/v1/students",
            "query": {
              "external_user_id": "user_1042",
              "limit": 10
            },
            "body": null
          }
        },
        {
          "name": "every field as text",
          "input": {
            "external_user_id": "user_1042",
            "email": "asha@example.com"
          },
          "request": {
            "method": "GET",
            "path": "/v1/students",
            "query": {
              "external_user_id": "user_1042",
              "email": "asha@example.com",
              "limit": 10
            },
            "body": null
          }
        }
      ]
    },
    {
      "key": "find_latest_result",
      "kind": "search",
      "noun": "Result",
      "label": "Find Latest Result",
      "description": "Finds a student's latest finished attempt (newest first), optionally on one test.",
      "op": "attempts.list",
      "method": "GET",
      "path": "/v1/attempts",
      "scope": "attempts:read",
      "fields": [
        {
          "key": "external_user_id",
          "label": "Your student id",
          "type": "string",
          "required": true,
          "help": "The id you used when you enrolled or signed the student in.",
          "to": "query:external_user_id",
          "example": "user_1042"
        },
        {
          "key": "test_id",
          "label": "Test",
          "type": "string",
          "dynamic": "tests",
          "required": false,
          "help": "Only this test (leave empty for any test).",
          "to": "query:test_id",
          "example": "tst_00000000000000000000000000000001"
        }
      ],
      "fixed": {
        "query:limit": 1
      },
      "output": {
        "kind": "list",
        "from": "data"
      },
      "pending": false,
      "sample_reply": {
        "data": [
          {
            "attempt_id": "att_3h5j7k9m1n3p5q7r9s1t3v5w7x9y1z2a",
            "attempt_number": 1,
            "status": "submitted",
            "external_user_id": "6b015d67a840e7f7a58b885b",
            "external_ref": "dmt_att_8f2c1",
            "candidate_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
            "test_id": "tst_6k2m9q4x8b1n7c3v5z0w2r4t6y8u0p1s",
            "started_at": "2026-11-30T05:00:04.000Z",
            "submitted_at": "2026-11-30T05:58:41.000Z",
            "submit_reason": "manual",
            "time_used_seconds": 3517,
            "score": 142.5,
            "max_score": 200,
            "correct": 76,
            "wrong": 15,
            "skipped": 9,
            "sections": [
              {
                "name": "General Intelligence",
                "score": 41,
                "max": 50,
                "correct": 21,
                "wrong": 2,
                "skipped": 2,
                "time_seconds": 880
              },
              {
                "name": "General Awareness",
                "score": 28.5,
                "max": 50,
                "correct": 15,
                "wrong": 3,
                "skipped": 7,
                "time_seconds": 610
              },
              {
                "name": "Quantitative Aptitude",
                "score": 33,
                "max": 50,
                "correct": 18,
                "wrong": 6,
                "skipped": 1,
                "time_seconds": 1290
              },
              {
                "name": "English Comprehension",
                "score": 40,
                "max": 50,
                "correct": 22,
                "wrong": 4,
                "skipped": 0,
                "time_seconds": 737
              }
            ],
            "questions": [
              {
                "q_no": 1,
                "section": "General Intelligence",
                "topic": "Reasoning · Analogy",
                "difficulty": "easy",
                "result": "correct",
                "marks": 2,
                "time_seconds": 31
              },
              {
                "q_no": 2,
                "section": "General Intelligence",
                "topic": "Reasoning · Coding-decoding",
                "difficulty": "medium",
                "result": "wrong",
                "marks": -0.5,
                "time_seconds": 74
              }
            ],
            "rank": 12,
            "total_candidates": 2318,
            "percentile": 99.5,
            "batch_percentile": 99.525453,
            "percentile_style": "exam",
            "rank_provisional": true,
            "counted": true
          }
        ],
        "next_cursor": null
      },
      "sample_output": {
        "attempt_id": "att_3h5j7k9m1n3p5q7r9s1t3v5w7x9y1z2a",
        "attempt_number": 1,
        "status": "submitted",
        "external_user_id": "6b015d67a840e7f7a58b885b",
        "external_ref": "dmt_att_8f2c1",
        "candidate_id": "cnd_8d0f2g4h6j8k0m2n4p6q8r0s2t4v6w8x",
        "test_id": "tst_6k2m9q4x8b1n7c3v5z0w2r4t6y8u0p1s",
        "started_at": "2026-11-30T05:00:04.000Z",
        "submitted_at": "2026-11-30T05:58:41.000Z",
        "submit_reason": "manual",
        "time_used_seconds": 3517,
        "score": 142.5,
        "max_score": 200,
        "correct": 76,
        "wrong": 15,
        "skipped": 9,
        "sections": [
          {
            "name": "General Intelligence",
            "score": 41,
            "max": 50,
            "correct": 21,
            "wrong": 2,
            "skipped": 2,
            "time_seconds": 880
          },
          {
            "name": "General Awareness",
            "score": 28.5,
            "max": 50,
            "correct": 15,
            "wrong": 3,
            "skipped": 7,
            "time_seconds": 610
          },
          {
            "name": "Quantitative Aptitude",
            "score": 33,
            "max": 50,
            "correct": 18,
            "wrong": 6,
            "skipped": 1,
            "time_seconds": 1290
          },
          {
            "name": "English Comprehension",
            "score": 40,
            "max": 50,
            "correct": 22,
            "wrong": 4,
            "skipped": 0,
            "time_seconds": 737
          }
        ],
        "questions": [
          {
            "q_no": 1,
            "section": "General Intelligence",
            "topic": "Reasoning · Analogy",
            "difficulty": "easy",
            "result": "correct",
            "marks": 2,
            "time_seconds": 31
          },
          {
            "q_no": 2,
            "section": "General Intelligence",
            "topic": "Reasoning · Coding-decoding",
            "difficulty": "medium",
            "result": "wrong",
            "marks": -0.5,
            "time_seconds": 74
          }
        ],
        "rank": 12,
        "total_candidates": 2318,
        "percentile": 99.5,
        "batch_percentile": 99.525453,
        "percentile_style": "exam",
        "rank_provisional": true,
        "counted": true
      },
      "cases": [
        {
          "name": "every field",
          "input": {
            "external_user_id": "user_1042",
            "test_id": "tst_00000000000000000000000000000001"
          },
          "request": {
            "method": "GET",
            "path": "/v1/attempts",
            "query": {
              "external_user_id": "user_1042",
              "test_id": "tst_00000000000000000000000000000001",
              "limit": 1
            },
            "body": null
          }
        },
        {
          "name": "required only",
          "input": {
            "external_user_id": "user_1042"
          },
          "request": {
            "method": "GET",
            "path": "/v1/attempts",
            "query": {
              "external_user_id": "user_1042",
              "limit": 1
            },
            "body": null
          }
        },
        {
          "name": "every field as text",
          "input": {
            "external_user_id": "user_1042",
            "test_id": "tst_00000000000000000000000000000001"
          },
          "request": {
            "method": "GET",
            "path": "/v1/attempts",
            "query": {
              "external_user_id": "user_1042",
              "test_id": "tst_00000000000000000000000000000001",
              "limit": 1
            },
            "body": null
          }
        }
      ]
    }
  ],
  "ops": {
    "attempts.list": {
      "method": "GET",
      "path": "/v1/attempts",
      "scope": "attempts:read",
      "body_keys": null,
      "query_keys": [
        "cursor",
        "external_user_id",
        "group_id",
        "limit",
        "series_id",
        "since",
        "sort",
        "status",
        "test_id"
      ],
      "pending": false
    },
    "enrollments.create": {
      "method": "POST",
      "path": "/v1/enrollments",
      "scope": "enrollments:write",
      "body_keys": [
        "consent",
        "group_id",
        "metadata",
        "notify",
        "series_id",
        "students",
        "test_id"
      ],
      "query_keys": null,
      "pending": false
    },
    "events.list": {
      "method": "GET",
      "path": "/v1/events",
      "scope": "webhooks:manage",
      "body_keys": null,
      "query_keys": [
        "cursor",
        "limit",
        "since",
        "type"
      ],
      "pending": false
    },
    "events.sample": {
      "method": "GET",
      "path": "/v1/events/samples/{type}",
      "scope": "webhooks:manage",
      "body_keys": null,
      "query_keys": null,
      "pending": false
    },
    "groups.list": {
      "method": "GET",
      "path": "/v1/groups",
      "scope": "candidates:read",
      "body_keys": null,
      "query_keys": null,
      "pending": false
    },
    "groups.members.add": {
      "method": "POST",
      "path": "/v1/groups/{group_id}/members",
      "scope": "candidates:write",
      "body_keys": [
        "external_user_ids",
        "student_ids"
      ],
      "query_keys": null,
      "pending": false
    },
    "launches.create": {
      "method": "POST",
      "path": "/v1/launches",
      "scope": "launch:write",
      "body_keys": [
        "email",
        "expires_in_seconds",
        "external_ref",
        "external_user_id",
        "metadata",
        "name",
        "phone",
        "redirect_after_submit",
        "return_url",
        "series_id",
        "test_id"
      ],
      "query_keys": null,
      "pending": false
    },
    "me": {
      "method": "GET",
      "path": "/v1/me",
      "scope": null,
      "body_keys": null,
      "query_keys": null,
      "pending": false
    },
    "series.list": {
      "method": "GET",
      "path": "/v1/series",
      "scope": "series:read",
      "body_keys": null,
      "query_keys": null,
      "pending": false
    },
    "students.list": {
      "method": "GET",
      "path": "/v1/students",
      "scope": "candidates:read",
      "body_keys": null,
      "query_keys": [
        "cursor",
        "email",
        "external_user_id",
        "group_id",
        "limit"
      ],
      "pending": false
    },
    "tests.create": {
      "method": "POST",
      "path": "/v1/tests",
      "scope": "tests:write",
      "body_keys": [
        "access",
        "attempts_allowed",
        "copy_from",
        "counted_attempt",
        "description",
        "duration_minutes",
        "ends_at",
        "expected_students",
        "instructions",
        "marks_per_question",
        "metadata",
        "multi_correct_marking",
        "name",
        "negative_marks",
        "proctoring",
        "publish",
        "results",
        "scoring",
        "sections",
        "show_leaderboard",
        "shuffle_questions",
        "starts_at",
        "timer",
        "total_marks"
      ],
      "query_keys": null,
      "pending": false
    },
    "tests.list": {
      "method": "GET",
      "path": "/v1/tests",
      "scope": "tests:read",
      "body_keys": null,
      "query_keys": [
        "cursor",
        "limit",
        "status",
        "updated_since"
      ],
      "pending": false
    },
    "webhook_endpoints.create": {
      "method": "POST",
      "path": "/v1/webhook-endpoints",
      "scope": "webhooks:manage",
      "body_keys": [
        "events",
        "include_answers",
        "include_contact",
        "url"
      ],
      "query_keys": null,
      "pending": false
    },
    "webhook_endpoints.delete": {
      "method": "DELETE",
      "path": "/v1/webhook-endpoints/{endpoint_id}",
      "scope": "webhooks:manage",
      "body_keys": null,
      "query_keys": null,
      "pending": false
    }
  }
} as const;
