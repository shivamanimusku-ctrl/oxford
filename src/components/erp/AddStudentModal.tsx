import React, { useEffect, useState } from "react";
import { UserPlus, Sparkles, School, User, Phone, Home, HeartPulse, Bus } from "lucide-react";
import { toast } from "sonner";
import { useErp } from "@/lib/erp/store";
import { CLASSES, BLOOD, HOUSES } from "@/lib/erp/data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function AddStudentModal() {
  const {
    isAddStudentOpen,
    addStudentClassId,
    closeAddStudentModal,
    addStudent,
    students,
    pushNotification,
  } = useErp();

  const [name, setName] = useState("");
  const [classId, setClassId] = useState(addStudentClassId || "8A");
  const [gender, setGender] = useState<"Male" | "Female">("Male");
  const [roll, setRoll] = useState<number>(1);
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [parentOccupation, setParentOccupation] = useState("Software Engineer");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [house, setHouse] = useState("Newton (Blue)");
  const [busRoute, setBusRoute] = useState("Route 1");
  const [address, setAddress] = useState("Koramangala, Bengaluru");
  const [medicalNotes, setMedicalNotes] = useState("No known conditions");

  // Keep classId in sync when opened from context with specific class selection
  useEffect(() => {
    if (addStudentClassId && addStudentClassId !== "all") {
      setClassId(addStudentClassId);
    }
  }, [addStudentClassId, isAddStudentOpen]);

  // Compute next available roll number for selected classId
  useEffect(() => {
    const classStudents = students.filter((s) => s.classId === classId);
    const maxRoll = classStudents.reduce((max, s) => (s.roll > max ? s.roll : max), 0);
    setRoll(maxRoll + 1);
  }, [classId, students]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter student full name.");
      return;
    }

    const targetClass = CLASSES.find((c) => c.id === classId) || CLASSES[0];
    const newAdmissionNo = `OHS/2026/${1300 + students.length + 1}`;

    const newStudent = addStudent({
      roll: Number(roll) || 1,
      admissionNo: newAdmissionNo,
      name: name.trim(),
      className: `Class ${targetClass.grade}`,
      section: targetClass.section,
      classId: targetClass.id,
      gender,
      photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name.trim())}&backgroundColor=c7d2fe,bfdbfe,bbf7d0`,
      attendance: 100,
      performance: 88,
      phone: phone.trim(),
      parentName: parentName.trim() || `Parent of ${name.trim().split(" ")[0]}`,
      parentPhone: phone.trim(),
      parentOccupation,
      status: "Active",
      bloodGroup,
      address,
      dob: "12 May 2013",
      house,
      busRoute,
      emergencyContact: phone.trim(),
      medicalNotes,
      homeworkCompletion: 100,
      marks: { English: 85, Maths: 88, Science: 90, Social: 82, Hindi: 86, Computer: 92 },
      behaviour: 95,
      feeStatus: "Paid",
      feeDue: 0,
    });

    toast.success(`Student ${newStudent.name} added to Class ${targetClass.label}!`, {
      description: `Admission No: ${newAdmissionNo} · Roll: ${newStudent.roll}`,
    });

    pushNotification({
      title: "New Student Intake",
      body: `${newStudent.name} admitted to Class ${targetClass.label} (Roll #${newStudent.roll})`,
      type: "event",
    });

    // Reset form
    setName("");
    setParentName("");
    closeAddStudentModal();
  };

  return (
    <Dialog open={isAddStudentOpen} onOpenChange={(open) => !open && closeAddStudentModal()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto sm:rounded-2xl p-6">
        <DialogHeader className="pb-3 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl brand-gradient text-primary-foreground shadow-md shadow-primary/20">
              <UserPlus className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                New Student Intake Form
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                  <Sparkles className="size-3" /> Academic Year 2025–26
                </span>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Register a new student and automatically allocate them into their designated
                section.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          {/* Section 1: Academic & Class Allocation */}
          <div className="rounded-xl border border-border/80 bg-muted/30 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <School className="size-4" /> Academic & Class Allocation
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="classSelect" className="text-xs font-medium">
                  Select Class & Section *
                </Label>
                <Select value={classId} onValueChange={setClassId}>
                  <SelectTrigger id="classSelect" className="bg-background">
                    <SelectValue placeholder="Select Class" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASSES.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.label} ({c.room}) — Teacher: {c.classTeacher}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rollInput" className="text-xs font-medium">
                  Roll Number
                </Label>
                <Input
                  id="rollInput"
                  type="number"
                  min={1}
                  max={60}
                  value={roll}
                  onChange={(e) => setRoll(Number(e.target.value))}
                  className="bg-background font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Student Basic Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <User className="size-4" /> Student Personal Details
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="studentName" className="text-xs font-medium">
                  Full Name of Student *
                </Label>
                <Input
                  id="studentName"
                  placeholder="e.g. Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-background font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Gender</Label>
                <RadioGroup
                  value={gender}
                  onValueChange={(v) => setGender(v as "Male" | "Female")}
                  className="flex gap-4 pt-1"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Male" id="g-male" />
                    <Label htmlFor="g-male" className="text-xs font-normal cursor-pointer">
                      Male
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Female" id="g-female" />
                    <Label htmlFor="g-female" className="text-xs font-normal cursor-pointer">
                      Female
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bloodGroup" className="text-xs font-medium">
                  Blood Group
                </Label>
                <Select value={bloodGroup} onValueChange={setBloodGroup}>
                  <SelectTrigger id="bloodGroup" className="bg-background">
                    <SelectValue placeholder="Blood Group" />
                  </SelectTrigger>
                  <SelectContent>
                    {["A+", "B+", "O+", "AB+", "A-", "O-"].map((bg) => (
                      <SelectItem key={bg} value={bg}>
                        {bg}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Section 3: Parent & Contact Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Phone className="size-4" /> Parent & Contact Details
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="parentName" className="text-xs font-medium">
                  Parent / Guardian Name
                </Label>
                <Input
                  id="parentName"
                  placeholder="e.g. Rajesh Sharma"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs font-medium">
                  Contact Phone Number
                </Label>
                <Input
                  id="phone"
                  placeholder="+91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-background font-mono"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address" className="text-xs font-medium">
                  Residential Address
                </Label>
                <Input
                  id="address"
                  placeholder="Street name, layout, city"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-background"
                />
              </div>
            </div>
          </div>

          {/* Section 4: House, Transport & Notes */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="house" className="text-xs font-medium">
                School House
              </Label>
              <Select value={house} onValueChange={setHouse}>
                <SelectTrigger id="house" className="bg-background">
                  <SelectValue placeholder="Select House" />
                </SelectTrigger>
                <SelectContent>
                  {HOUSES.map((h) => (
                    <SelectItem key={h} value={h}>
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="busRoute" className="text-xs font-medium">
                Bus Transport Route
              </Label>
              <Select value={busRoute} onValueChange={setBusRoute}>
                <SelectTrigger id="busRoute" className="bg-background">
                  <SelectValue placeholder="Bus Route" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 8 }, (_, i) => `Route ${i + 1}`).map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-border/60 gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={closeAddStudentModal}>
              Cancel
            </Button>
            <Button type="submit" className="brand-gradient font-semibold">
              <UserPlus className="size-4 mr-1.5" /> Save & Admit Student
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
