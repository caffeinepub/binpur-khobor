import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { BookMarked, ImagePlus, Video } from "lucide-react";
import { toast } from "sonner";

interface CreateModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const OPTIONS = [
  {
    icon: ImagePlus,
    label: "Create Post",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: Video,
    label: "Upload Reel",
    color: "text-primary",
    bg: "bg-orange-50",
  },
  {
    icon: BookMarked,
    label: "Add Story",
    color: "text-green-600",
    bg: "bg-green-50",
  },
] as const;

export default function CreateModal({ open, setOpen }: CreateModalProps) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl"
        data-ocid="create.sheet"
      >
        <SheetHeader className="mb-6">
          <SheetTitle className="font-display text-center text-xl">
            Create
          </SheetTitle>
        </SheetHeader>
        <div className="flex justify-around pb-8">
          {OPTIONS.map(({ icon: Icon, label, color, bg }, i) => (
            <button
              key={label}
              type="button"
              className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              onClick={() => {
                toast.success(`${label} opened!`);
                setOpen(false);
              }}
              data-ocid={`create.button.${i + 1}`}
            >
              <div
                className={`w-16 h-16 ${bg} rounded-2xl flex items-center justify-center`}
              >
                <Icon className={`w-7 h-7 ${color}`} />
              </div>
              <span className="text-sm font-semibold text-foreground">
                {label}
              </span>
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
