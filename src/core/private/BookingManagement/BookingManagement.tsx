import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { useEffect, useState } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import { useBranches } from "@/hooks/useBranches";
import {
  useAddBooking,
  useDeleteBooking,
  useGetAllBooking,
  useUpdateBooking,
} from "@/components/ApiCall/Api";
import { LoadingData } from "@/helper/loadingData";

import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import "./calendar-dark-mode.css";

const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const DnDCalendar = withDragAndDrop(Calendar);

export enum BookingStatus {
  CONFIRMED = "CONFIRM",
  PENDING = "PENDING",
  CANCELLED = "CANCEL",
}

type CalendarEvent = {
  id: number;
  title: string;
  start: Date;
  end: Date;
  status: BookingStatus;
  editable: boolean;
  buildingId?: number | string;
  description?: string;
};

const BookingManagement = () => {
  const { branches, branchLoading, branchPending } = useBranches();
  const {
    data: bookingRes,
    isLoading: bookingLoading,
    isPending: bookingPending,
    refetch: refetchBookings,
  } = useGetAllBooking();
  const addBookingMutate = useAddBooking();
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(
    null
  );
  const updateBookingMutate = useUpdateBooking(selectedBookingId ?? undefined);
  const deleteBookingMutate = useDeleteBooking();

  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const [open, setOpen] = useState(false);
  const [slotInfo, setSlotInfo] = useState<{
    start: Date;
    end: Date;
  } | null>(null);
  const [title, setTitle] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [status, setStatus] = useState<BookingStatus>(BookingStatus.CONFIRMED);
  const [buildingId, setBuildingId] = useState("");
  const [description, setDescription] = useState("");

  // TODO: Wire this up to real auth/role from context
  const currentUserRole: string = "ADMIN";

  const canEditEvent = (event: any) =>
    currentUserRole === "ADMIN" || event.editable;

  useEffect(() => {
    const apiData = bookingRes?.data ?? [];
    const mapped: CalendarEvent[] = apiData.map((b) => ({
      id: b.id,
      title: b.title,
      description: b.description,
      start: new Date(b.startDate),
      end: new Date(b.endDate),
      status: b.status as BookingStatus,
      buildingId: b.buildingId ?? b.building?.id ?? "",
      editable: currentUserRole === "ADMIN",
    }));
    setEvents(mapped);
  }, [bookingRes, currentUserRole]);

  const resetDialogState = () => {
    setOpen(false);
    setSelectedEvent(null);
    setTitle("");
    setStatus(BookingStatus.CONFIRMED);
    setBuildingId("");
    setDescription("");
    setSlotInfo(null);
  };

  const handleNewBooking = () => {
    const now = new Date();
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      now.getHours() + 1,
      0
    );
    const end = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate(),
      start.getHours() + 1,
      0
    );

    setSelectedEvent(null);
    setSelectedBookingId(null);
    setTitle("");
    setStatus(BookingStatus.CONFIRMED);
    setBuildingId("");
    setDescription("");
    setSlotInfo({ start, end });
    setOpen(true);
  };

  const handleSelectSlot = (slot: any) => {
    setSelectedEvent(null);
    setSelectedBookingId(null);
    setTitle("");
    setStatus(BookingStatus.CONFIRMED);
    setBuildingId("");
    setDescription("");
    setSlotInfo({
      start: slot.start,
      end: slot.end,
    });
    setOpen(true);
  };

  const handleSelectEvent = (event: any) => {
    if (!canEditEvent(event)) return;

    setSelectedEvent(event);
    setSelectedBookingId(event.id);
    setTitle(event.title);
    setStatus((event.status as BookingStatus) || BookingStatus.CONFIRMED);
    setBuildingId(event.buildingId || "");
    setDescription(event.description || "");
    setSlotInfo({
      start: event.start,
      end: event.end,
    });
    setOpen(true);
  };

  const handleSaveEvent = () => {
    if (!title.trim() || !slotInfo) return;
    if (!buildingId) return;

    // overlap check (added later)
    if (hasOverlap(slotInfo.start, slotInfo.end, selectedEvent?.id)) {
      alert("Time slot overlaps with another booking");
      return;
    }

    const payload = {
      title,
      description,
      buildingId: Number(buildingId),
      startDate: slotInfo.start.toISOString(),
      endDate: slotInfo.end.toISOString(),
      status,
    };

    if (selectedEvent && selectedEvent.id) {
      updateBookingMutate.mutate(payload as any, {
        onSuccess: () => {
          refetchBookings();
          resetDialogState();
        },
      });
    } else {
      addBookingMutate.mutate(payload as any, {
        onSuccess: () => {
          refetchBookings();
          resetDialogState();
        },
      });
    }
  };

  const handleEventDrop = ({ event, start, end }: any) => {
    if (hasOverlap(start, end, event.id)) {
      alert("Time slot overlaps with another booking");
      return;
    }

    setEvents((prev) =>
      prev.map((e) => (e.id === event.id ? { ...e, start, end } : e))
    );

    const payload = {
      title: event.title,
      description: event.description,
      buildingId: Number(event.buildingId),
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      status: (event.status as BookingStatus) || BookingStatus.CONFIRMED,
    };

    setSelectedBookingId(event.id);
    updateBookingMutate.mutate(payload as any, {
      onSuccess: () => {
        refetchBookings();
      },
    });
  };

  const handleEventResize = ({ event, start, end }: any) => {
    handleEventDrop({ event, start, end });
  };

  const handleDeleteEvent = () => {
    if (!selectedEvent) return;

    deleteBookingMutate.mutate({ id: selectedEvent.id } as any, {
      onSuccess: () => {
        refetchBookings();
        resetDialogState();
      },
    });
  };

  const eventStyleGetter = (event: any) => {
    let backgroundColor = "#2563eb"; // CONFIRMED

    if (event.status === "PENDING") backgroundColor = "#f59e0b";
    if (event.status === "CANCELLED") backgroundColor = "#ef4444";

    return {
      style: {
        backgroundColor,
        borderRadius: "6px",
        color: "white",
        border: "none",
      },
    };
  };

  const hasOverlap = (
    start: Date,
    end: Date,
    ignoreId: number | null = null
  ) => {
    return events.some((e: any) => {
      if (ignoreId && e.id === ignoreId) return false;

      return start < e.end && end > e.start;
    });
  };

  const formatForInput = (date: Date | undefined) => {
    if (!date) return "";
    return format(date, "yyyy-MM-dd'T'HH:mm");
  };

  if (bookingLoading || bookingPending) {
    return <LoadingData />;
  }

  return (
    <div className="h-[calc(100vh-80px)] bg-slate-50 dark:bg-background">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-foreground">
            Booking Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            View, create, and manage bookings on a unified calendar.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 rounded-full bg-white dark:bg-card px-3 py-1.5 text-xs text-slate-500 dark:text-muted-foreground shadow-sm sm:flex">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Confirmed
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Pending
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Cancelled
            </span>
          </div>

          {currentUserRole !== "VIEWER" && (
            <Button onClick={handleNewBooking} className="shadow-sm">
              + New Booking
            </Button>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={(isOpen) => (!isOpen ? resetDialogState() : setOpen(true))}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {selectedEvent ? "Edit booking" : "Create booking"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-foreground">
                Title
              </label>
              <Input
                placeholder="What is this booking for?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-foreground">
                Building
              </label>
              <select
                className="w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card px-3 py-2 text-sm text-slate-700 dark:text-foreground shadow-sm outline-none ring-0 transition hover:border-slate-300 dark:hover:border-border focus:border-slate-400 dark:focus:border-ring disabled:bg-slate-100 dark:disabled:bg-muted disabled:text-slate-400 dark:disabled:text-muted-foreground"
                value={buildingId}
                onChange={(e) => setBuildingId(e.target.value)}
                disabled={branchLoading || branchPending}
              >
                <option value="">Select building</option>
                {branches.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-foreground">
                Description
              </label>
              <Input
                placeholder="Short description of the booking"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-foreground">
                  Start
                </label>
                <Input
                  type="datetime-local"
                  value={formatForInput(slotInfo?.start)}
                  onChange={(e) =>
                    setSlotInfo((prev) => {
                      const next = prev ?? {
                        start: new Date(),
                        end: new Date(),
                      };
                      const start = new Date(e.target.value);
                      return {
                        ...next,
                        start,
                      };
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-foreground">
                  End
                </label>
                <Input
                  type="datetime-local"
                  value={formatForInput(slotInfo?.end)}
                  onChange={(e) =>
                    setSlotInfo((prev) => {
                      const next = prev ?? {
                        start: new Date(),
                        end: new Date(),
                      };
                      const end = new Date(e.target.value);
                      return {
                        ...next,
                        end,
                      };
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-foreground">
                Status
              </label>
              <select
                className="w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card px-3 py-2 text-sm text-slate-700 dark:text-foreground shadow-sm outline-none ring-0 transition hover:border-slate-300 dark:hover:border-border focus:border-slate-400 dark:focus:border-ring"
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingStatus)}
              >
                <option value={BookingStatus.CONFIRMED}>Confirmed</option>
                <option value={BookingStatus.PENDING}>Pending</option>
                <option value={BookingStatus.CANCELLED}>Cancelled</option>
              </select>
            </div>
          </div>

          <DialogFooter className="mt-4 flex items-center justify-between gap-2">
            {selectedEvent ? (
              <Button
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={handleDeleteEvent}
              >
                Delete
              </Button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={resetDialogState}>
                Cancel
              </Button>
              <Button onClick={handleSaveEvent}>
                {selectedEvent ? "Update booking" : "Create booking"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="h-[calc(100%-88px)] rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card p-3 shadow-sm lg:p-4">
        <DnDCalendar
          localizer={localizer}
          events={events}
          startAccessor={(event: any) => event.start}
          endAccessor={(event: any) => event.end}
          selectable={currentUserRole !== "VIEWER"}
          resizable
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          onEventDrop={handleEventDrop}
          onEventResize={handleEventResize}
          eventPropGetter={eventStyleGetter}
          draggableAccessor={canEditEvent}
          resizableAccessor={canEditEvent}
          defaultView="week"
          views={["month", "week", "day", "agenda"]}
          style={{ height: "100%" }}
        />
      </div>
    </div>
  );
};

export default BookingManagement;
