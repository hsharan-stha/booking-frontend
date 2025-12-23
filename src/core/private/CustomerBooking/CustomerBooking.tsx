import { useState, useEffect } from "react";
import { useAuth } from "@/components/ContextApi/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  useGetAllServiceTypes,
  useGetAvailableBookingSlots,
  useCreateBooking,
  useGetCustomerBookings,
  useCancelBooking,
  useRescheduleBooking,
  useGetAllBuilding,
} from "@/components/ApiCall/Api";
import { BookingStatus, ServiceTypeModel, ServiceSlotResponse } from "../BookingManagement/types";
import { format, addDays } from "date-fns";
import { toast } from "sonner";
import { Calendar, Clock, MapPin, Wrench, X, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CustomerBooking = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );
  const [selectedBuildingId, setSelectedBuildingId] = useState<number | null>(null);
  const [selectedServiceType, setSelectedServiceType] = useState<ServiceTypeModel | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<ServiceSlotResponse | null>(null);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [vehicleInfo, setVehicleInfo] = useState("");
  const [notes, setNotes] = useState("");

  const { data: serviceTypes } = useGetAllServiceTypes();
  const { data: buildings } = useGetAllBuilding();
  const { data: availableSlots, refetch: refetchSlots } = useGetAvailableBookingSlots(
    selectedDate,
    selectedBuildingId ?? 0,
    !!selectedDate && !!selectedBuildingId
  );
  const { data: customerBookings, refetch: refetchBookings } = useGetCustomerBookings(
    (user as any)?.id
  );
  const createBooking = useCreateBooking();
  const cancelBooking = useCancelBooking(undefined);
  const rescheduleBooking = useRescheduleBooking(undefined);

  useEffect(() => {
    if (buildings?.data && buildings.data.length > 0 && !selectedBuildingId) {
      setSelectedBuildingId(buildings.data[0].id);
    }
  }, [buildings, selectedBuildingId]);

  const handleBookSlot = () => {
    if (!selectedServiceType || !selectedSlot || !selectedBuildingId) {
      toast.error("Please select service type, building, and time slot");
      return;
    }

    createBooking.mutate(
      {
        serviceTypeId: selectedServiceType.id!,
        serviceSlotId: selectedSlot.id,
        buildingId: selectedBuildingId,
        vehicleInfo,
        notes,
      },
      {
        onSuccess: () => {
          toast.success("Booking created successfully!");
          setBookingDialogOpen(false);
          setVehicleInfo("");
          setNotes("");
          setSelectedSlot(null);
          refetchBookings();
          refetchSlots();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to create booking");
        },
      }
    );
  };

  const handleCancelBooking = (bookingId: number) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    cancelBooking.mutate(
      { id: bookingId } as any,
      {
        onSuccess: () => {
          toast.success("Booking cancelled successfully");
          refetchBookings();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to cancel booking");
        },
      }
    );
  };

  const handleReschedule = (bookingId: number, newSlotId: number) => {
    rescheduleBooking.mutate(
      { bookingId, newServiceSlotId: newSlotId } as any,
      {
        onSuccess: () => {
          toast.success("Booking rescheduled successfully");
          refetchBookings();
          refetchSlots();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to reschedule booking");
        },
      }
    );
  };

  const getStatusBadge = (status: BookingStatus) => {
    const variants: Record<BookingStatus, "default" | "secondary" | "destructive" | "outline"> = {
      [BookingStatus.PENDING]: "secondary",
      [BookingStatus.CONFIRMED]: "default",
      [BookingStatus.COMPLETED]: "outline",
      [BookingStatus.CANCELLED]: "destructive",
    };

    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const availableDates = Array.from({ length: 14 }, (_, i) =>
    addDays(new Date(), i)
  );

  return (
    <div className="h-[calc(100vh-80px)] bg-slate-50 dark:bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-foreground">
            Book a Service
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            Select a service type and available time slot for your bike service
          </p>
        </div>

        <Tabs defaultValue="book" className="w-full">
          <TabsList>
            <TabsTrigger value="book">Book Service</TabsTrigger>
            <TabsTrigger value="my-bookings">My Bookings</TabsTrigger>
          </TabsList>

          <TabsContent value="book" className="space-y-6">
            {/* Service Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5" />
                  Select Service Type
                </CardTitle>
                <CardDescription>Choose the type of service you need</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {serviceTypes?.data?.map((service) => (
                    <Card
                      key={service.id}
                      className={`cursor-pointer transition-all ${
                        selectedServiceType?.id === service.id
                          ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950"
                          : "hover:shadow-md"
                      }`}
                      onClick={() => setSelectedServiceType(service)}
                    >
                      <CardContent className="p-4">
                        <h3 className="font-semibold">{service.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {service.description}
                        </p>
                        <p className="text-lg font-bold text-blue-600 mt-2">
                          ${service.basePrice}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Duration: {service.durationMinutes} min
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Building Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Select Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <select
                  className="w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card px-3 py-2 text-sm"
                  value={selectedBuildingId ?? ""}
                  onChange={(e) => setSelectedBuildingId(Number(e.target.value))}
                >
                  <option value="">Select a location</option>
                  {buildings?.data?.map((building) => (
                    <option key={building.id} value={building.id}>
                      {building.name}
                    </option>
                  ))}
                </select>
              </CardContent>
            </Card>

            {/* Date Selection */}
            {selectedBuildingId && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Select Date
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {availableDates.map((date) => {
                      const dateStr = format(date, "yyyy-MM-dd");
                      const isSelected = selectedDate === dateStr;
                      return (
                        <button
                          key={dateStr}
                          onClick={() => setSelectedDate(dateStr)}
                          className={`px-4 py-2 rounded-md text-sm whitespace-nowrap ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "bg-white dark:bg-card border border-slate-200 dark:border-border hover:bg-slate-50 dark:hover:bg-muted"
                          }`}
                        >
                          {format(date, "EEE, MMM d")}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Time Slots */}
            {selectedDate && selectedBuildingId && selectedServiceType && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Available Time Slots
                  </CardTitle>
                  <CardDescription>
                    Select an available time slot for {format(new Date(selectedDate), "MMMM d, yyyy")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {availableSlots?.data && availableSlots.data.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {availableSlots.data.map((slot) => (
                        <button
                          key={slot.id}
                          onClick={() => {
                            setSelectedSlot(slot);
                            setBookingDialogOpen(true);
                          }}
                          disabled={slot.availableSpots === 0}
                          className={`p-4 rounded-lg border text-left transition-all ${
                            slot.availableSpots === 0
                              ? "bg-slate-100 dark:bg-muted border-slate-200 cursor-not-allowed opacity-50"
                              : selectedSlot?.id === slot.id
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-950 ring-2 ring-blue-500"
                              : "border-slate-200 dark:border-border hover:border-blue-300 hover:shadow-md"
                          }`}
                        >
                          <div className="font-semibold">
                            {slot.startTime} - {slot.endTime}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {slot.availableSpots} spot{slot.availableSpots !== 1 ? "s" : ""} available
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No available slots for this date. Please select another date.
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="my-bookings">
            <Card>
              <CardHeader>
                <CardTitle>My Bookings</CardTitle>
                <CardDescription>View and manage your service bookings</CardDescription>
              </CardHeader>
              <CardContent>
                {customerBookings?.data && customerBookings.data.length > 0 ? (
                  <div className="space-y-4">
                    {customerBookings.data.map((booking: any) => (
                      <Card key={booking.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold">
                                  {booking.serviceType?.name || "Service"}
                                </h3>
                                {getStatusBadge(booking.status)}
                              </div>
                              <div className="space-y-1 text-sm text-muted-foreground">
                                <p>
                                  <Calendar className="inline h-4 w-4 mr-1" />
                                  {format(new Date(booking.serviceSlot?.date || booking.startDate), "MMMM d, yyyy")}
                                </p>
                                <p>
                                  <Clock className="inline h-4 w-4 mr-1" />
                                  {booking.serviceSlot?.startTime || format(new Date(booking.startDate), "HH:mm")} -{" "}
                                  {booking.serviceSlot?.endTime || format(new Date(booking.endDate), "HH:mm")}
                                </p>
                                {booking.vehicleInfo && (
                                  <p>Vehicle: {booking.vehicleInfo}</p>
                                )}
                                {booking.assignedStaff && (
                                  <p>Assigned to: {booking.assignedStaff.firstName} {booking.assignedStaff.lastName}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              {booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED ? (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCancelBooking(booking.id)}
                                  >
                                    <X className="h-4 w-4 mr-1" />
                                    Cancel
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      // Reschedule logic - would open a dialog to select new slot
                                      toast.info("Reschedule feature - select a new slot");
                                    }}
                                  >
                                    <RefreshCw className="h-4 w-4 mr-1" />
                                    Reschedule
                                  </Button>
                                </>
                              ) : null}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    You don't have any bookings yet.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Booking Dialog */}
        <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Booking</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedServiceType && (
                <div>
                  <p className="text-sm font-medium">Service Type</p>
                  <p className="text-lg">{selectedServiceType.name}</p>
                  <p className="text-sm text-muted-foreground">${selectedServiceType.basePrice}</p>
                </div>
              )}
              {selectedSlot && (
                <div>
                  <p className="text-sm font-medium">Time Slot</p>
                  <p>
                    {format(new Date(selectedDate), "MMMM d, yyyy")} - {selectedSlot.startTime} to {selectedSlot.endTime}
                  </p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium">Vehicle Information (Optional)</label>
                <Input
                  placeholder="e.g., Honda CBR 250"
                  value={vehicleInfo}
                  onChange={(e) => setVehicleInfo(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Additional Notes (Optional)</label>
                <Input
                  placeholder="Any special requirements..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setBookingDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleBookSlot} disabled={createBooking.isPending}>
                {createBooking.isPending ? "Booking..." : "Confirm Booking"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default CustomerBooking;

