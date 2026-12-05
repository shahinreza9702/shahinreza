
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";

import { apiRequest } from "@/lib/api";

type ContactView = "inbox" | "archived" | "trash";
type ReadFilter = "all" | "read" | "unread";

interface ContactMessage {
  _id: string;
  sender: "visitor" | "admin";
  body: string;
  emailStatus: "not_required" | "pending" | "sent" | "failed";
  emailError?: string;
  sentAt?: string;
  createdAt: string;
}

interface Contact {
  _id: string;
  name: string;
  email: string;
  subject: string;
  messages: ContactMessage[];
  isRead: boolean;
  archivedAt: string | null;
  trashedAt: string | null;
  lastMessageAt: string;
  createdAt: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ContactListResponse {
  success: boolean;
  data: Contact[];
  pagination: Pagination;
  unreadCount: number;
}

interface ContactResponse {
  success: boolean;
  message?: string;
  emailStatus?: "sent" | "failed" | "pending";
  data: Contact;
}

const formatDate = (value: string) => {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
};

const getLatestMessage = (contact: Contact) => {
  return contact.messages[contact.messages.length - 1];
};

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const [view, setView] = useState<ContactView>("inbox");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [reply, setReply] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    setListError("");

    try {
      const params = new URLSearchParams({
        view,
        page: String(page),
        limit: "10",
        search,
        read: view === "inbox" ? readFilter : "all",
      });

      const response = await apiRequest<ContactListResponse>(
        `/admin/contacts?${params.toString()}`,
      );

      setContacts(response.data);
      setPagination(response.pagination);
      setUnreadCount(response.unreadCount);

      setSelectedContact((current) => {
        if (
          current &&
          !response.data.some((contact) => contact._id === current._id)
        ) {
          return null;
        }

        return current;
      });
    } catch (error) {
      setListError(
        error instanceof Error
          ? error.message
          : "Unable to load contact messages.",
      );
    } finally {
      setLoading(false);
    }
  }, [view, page, search, readFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchContacts();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchContacts]);

  const openContact = async (id: string) => {
    try {
      const response = await apiRequest<ContactResponse>(
        `/admin/contacts/${id}`,
      );

      let contact = response.data;

      if (!contact.isRead && !contact.trashedAt) {
        const readResponse = await apiRequest<ContactResponse>(
          `/admin/contacts/${id}/read-status`,
          {
            method: "PATCH",
            body: JSON.stringify({ isRead: true }),
          },
        );

        contact = readResponse.data;
      }

      setSelectedContact(contact);
      setReply("");

      if (!response.data.isRead) {
        setContacts((current) =>
          current.map((item) =>
            item._id === id ? { ...item, isRead: true } : item,
          ),
        );

        setUnreadCount((current) => Math.max(0, current - 1));
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to open this conversation.",
      );
    }
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
    setSelectedContact(null);
  };

  const handleReadFilter = (value: ReadFilter) => {
    setReadFilter(value);
    setPage(1);
    setSelectedContact(null);
  };

  const handleViewChange = (value: ContactView) => {
    setView(value);
    setPage(1);
    setSelectedContact(null);
    setSearch("");
    setSearchInput("");
    setReadFilter("all");
  };

  const handleReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedContact || !reply.trim()) {
      return;
    }

    setSendingReply(true);

    try {
      const response = await apiRequest<ContactResponse>(
        `/admin/contacts/${selectedContact._id}/replies`,
        {
          method: "POST",
          body: JSON.stringify({ message: reply.trim() }),
        },
      );

      setSelectedContact(response.data);
      setReply("");

      if (response.emailStatus === "sent") {
        toast.success("Reply sent successfully.");
      } else {
        toast.error("Reply saved, but email delivery failed.");
      }

      await fetchContacts();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to send reply.",
      );
    } finally {
      setSendingReply(false);
    }
  };

  const handleContactAction = async (
    action: "archive" | "unarchive" | "trash" | "restore" | "permanent",
  ) => {
    if (!selectedContact) {
      return;
    }

    if (
      action === "permanent" &&
      !window.confirm(
        "Permanently delete this conversation? This cannot be undone.",
      )
    ) {
      return;
    }

    setActionLoading(true);

    const id = selectedContact._id;

    const actionConfig = {
      archive: {
        endpoint: `/admin/contacts/${id}/archive`,
        method: "PATCH",
        message: "Conversation archived.",
      },
      unarchive: {
        endpoint: `/admin/contacts/${id}/unarchive`,
        method: "PATCH",
        message: "Conversation moved to Inbox.",
      },
      trash: {
        endpoint: `/admin/contacts/${id}`,
        method: "DELETE",
        message: "Conversation moved to Trash.",
      },
      restore: {
        endpoint: `/admin/contacts/${id}/restore`,
        method: "PATCH",
        message: "Conversation restored.",
      },
      permanent: {
        endpoint: `/admin/contacts/${id}/permanent`,
        method: "DELETE",
        message: "Conversation permanently deleted.",
      },
    } as const;

    const config = actionConfig[action];

    try {
      await apiRequest(config.endpoint, {
        method: config.method,
      });

      toast.success(config.message);
      setSelectedContact(null);
      setReply("");
      await fetchContacts();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to complete this action.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleRead = async () => {
    if (!selectedContact) {
      return;
    }

    const nextStatus = !selectedContact.isRead;

    try {
      const response = await apiRequest<ContactResponse>(
        `/admin/contacts/${selectedContact._id}/read-status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isRead: nextStatus }),
        },
      );

      setSelectedContact(response.data);
      toast.success(nextStatus ? "Marked as read." : "Marked as unread.");
      await fetchContacts();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update status.",
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section>
        <p className="text-sm font-medium text-primary">MESSAGES</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Contact Inbox
        </h1>
        <p className="mt-2 text-sm text-muted">
          Manage visitor messages and reply directly through email.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Messages", value: pagination.total },
          { label: "Unread Messages", value: unreadCount },
          { label: "Current View", value: view },
        ].map((item) => (
          <article
            key={item.label}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <p className="text-sm text-muted">{item.label}</p>
            <p className="mt-2 text-2xl font-bold capitalize">
              {loading ? "—" : item.value}
            </p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["inbox", "Inbox"],
                ["archived", "Archived"],
                ["trash", "Trash"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => handleViewChange(value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  view === value
                    ? "bg-primary text-white"
                    : "text-muted hover:bg-surface-elevated hover:text-white"
                }`}
              >
                {label}
                {value === "inbox" && unreadCount > 0 && (
                  <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void fetchContacts()}
            disabled={loading}
            className="rounded-lg border border-border px-3 py-2 text-sm text-muted transition-colors hover:border-primary hover:text-white disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name, email or subject..."
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary"
          />

          <button
            type="submit"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Search
          </button>
        </form>

        {view === "inbox" && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
            <span className="mr-2 text-xs font-medium text-muted">
              Filter:
            </span>

            {(
              [
                ["all", "All"],
                ["unread", "Unread"],
                ["read", "Read"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => handleReadFilter(value)}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  readFilter === value
                    ? "bg-primary/15 text-primary"
                    : "text-muted hover:bg-surface-elevated"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {listError && (
          <div
            role="alert"
            className="m-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
          >
            {listError}
            <button
              type="button"
              onClick={() => void fetchContacts()}
              className="ml-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="grid min-h-[560px] lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.5fr)]">
          <div className="border-b border-border lg:border-b-0 lg:border-r">
            <div className="border-b border-border px-4 py-3">
              <p className="text-xs font-medium text-muted">
                {pagination.total} conversation(s)
              </p>
            </div>

            {loading ? (
              <p className="p-8 text-center text-sm text-muted">
                Loading messages...
              </p>
            ) : contacts.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-medium">No messages found</p>
                <p className="mt-2 text-sm text-muted">
                  Messages will appear here when visitors contact you.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {contacts.map((contact) => {
                  const latest = getLatestMessage(contact);
                  const active = selectedContact?._id === contact._id;

                  return (
                    <li key={contact._id}>
                      <button
                        type="button"
                        onClick={() => void openContact(contact._id)}
                        className={`w-full p-4 text-left transition-colors hover:bg-background/60 ${
                          active ? "bg-primary/10" : ""
                        } ${!contact.isRead ? "bg-background/30" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p
                            className={`truncate text-sm ${
                              !contact.isRead
                                ? "font-bold text-white"
                                : "font-medium"
                            }`}
                          >
                            {contact.name}
                          </p>
                          <span className="shrink-0 text-[11px] text-muted">
                            {formatDate(contact.lastMessageAt)}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs text-muted">
                          {contact.email}
                        </p>

                        <p className="mt-2 truncate text-sm font-medium">
                          {contact.subject}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs text-muted">
                          {latest?.body ?? "No message"}
                        </p>

                        <div className="mt-3 flex items-center gap-2">
                          {!contact.isRead && (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                              UNREAD
                            </span>
                          )}

                          {contact.archivedAt && (
                            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400">
                              ARCHIVED
                            </span>
                          )}

                          {contact.trashedAt && (
                            <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] text-red-400">
                              TRASH
                            </span>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border p-4">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-border px-3 py-2 text-xs disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-xs text-muted">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages || loading}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-border px-3 py-2 text-xs disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          <div className="min-w-0">
            {!selectedContact ? (
              <div className="flex min-h-[560px] flex-col items-center justify-center p-8 text-center">
                <div className="text-4xl text-muted">✉</div>
                <h2 className="mt-4 text-lg font-semibold">
                  Your conversations
                </h2>
                <p className="mt-2 max-w-sm text-sm text-muted">
                  Select a message from the list to read the conversation and reply.
                </p>
              </div>
            ) : (
              <div className="flex min-h-[560px] flex-col">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold">
                      {selectedContact.subject}
                    </h2>
                    <p className="mt-2 text-sm text-muted">
                      {selectedContact.name}
                    </p>
                    <a
                      href={`mailto:${selectedContact.email}`}
                      className="mt-1 block break-all text-sm text-primary hover:underline"
                    >
                      {selectedContact.email}
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {view === "inbox" && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleToggleRead()}
                          className="rounded-lg border border-border px-3 py-2 text-xs hover:border-primary"
                        >
                          Mark as {selectedContact.isRead ? "Unread" : "Read"}
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => void handleContactAction("archive")}
                          className="rounded-lg border border-border px-3 py-2 text-xs hover:border-primary disabled:opacity-50"
                        >
                          Archive
                        </button>
                      </>
                    )}

                    {view === "archived" && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void handleContactAction("unarchive")}
                        className="rounded-lg border border-border px-3 py-2 text-xs hover:border-primary disabled:opacity-50"
                      >
                        Move to Inbox
                      </button>
                    )}

                    {view !== "trash" && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void handleContactAction("trash")}
                        className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Move to Trash
                      </button>
                    )}

                    {view === "trash" && (
                      <>
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => void handleContactAction("restore")}
                          className="rounded-lg border border-border px-3 py-2 text-xs hover:border-primary disabled:opacity-50"
                        >
                          Restore
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => void handleContactAction("permanent")}
                          className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                        >
                          Delete Permanently
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex-1 space-y-5 overflow-y-auto p-5">
                  {selectedContact.messages.map((message) => (
                    <article
                      key={message._id}
                      className={`rounded-xl border p-4 ${
                        message.sender === "admin"
                          ? "border-primary/20 bg-primary/5"
                          : "border-border bg-background/50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold">
                          {message.sender === "admin"
                            ? "You"
                            : selectedContact.name}
                        </p>

                        <span className="text-xs text-muted">
                          {formatDate(message.createdAt)}
                        </span>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7">
                        {message.body}
                      </p>

                      {message.sender === "admin" && (
                        <div className="mt-3 border-t border-border pt-3">
                          <p className="text-xs text-muted">
                            Email status:{" "}
                            <span
                              className={
                                message.emailStatus === "sent"
                                  ? "text-emerald-400"
                                  : message.emailStatus === "failed"
                                    ? "text-red-400"
                                    : "text-amber-400"
                              }
                            >
                              {message.emailStatus}
                            </span>
                          </p>

                          {message.emailError && (
                            <p className="mt-1 break-words text-xs text-red-400">
                              {message.emailError}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>

                {view !== "trash" && (
                  <form
                    onSubmit={handleReply}
                    className="space-y-3 border-t border-border p-5"
                  >
                    <label
                      htmlFor="contact-reply"
                      className="block text-sm font-semibold"
                    >
                      Reply to {selectedContact.name}
                    </label>

                    <textarea
                      id="contact-reply"
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      rows={5}
                      maxLength={10000}
                      required
                      placeholder="Write your reply..."
                      className="w-full resize-y rounded-xl border border-border bg-background p-4 text-sm leading-6 outline-none transition-colors focus:border-primary"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-muted">
                        Reply will be sent to {selectedContact.email}
                      </p>

                      <button
                        type="submit"
                        disabled={sendingReply || !reply.trim()}
                        className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {sendingReply ? "Sending..." : "Send Reply"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
