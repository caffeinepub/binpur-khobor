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
import { loadConfig } from "@/config";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import type { Page } from "@/types";
import { StorageClient } from "@/utils/StorageClient";
import { HttpAgent } from "@icp-sdk/core/agent";
import {
  ArrowLeft,
  Camera,
  CheckCircle,
  CreditCard,
  FileText,
  Loader2,
  Truck,
  Upload,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface DeliveryRegisterPageProps {
  setActivePage: (page: Page) => void;
}

type ExtendedActor = {
  registerDeliveryPartner(
    fullName: string,
    phone: string,
    email: string,
    address: string,
    aadhaarUrl: string,
    licenseUrl: string,
    panUrl: string,
    vehicleType: string,
    vehicleNumber: string,
    bankOrUpiId: string,
  ): Promise<bigint>;
};

interface ImageUploadState {
  file: File | null;
  previewUrl: string | null;
  uploadedUrl: string | null;
  uploading: boolean;
  progress: number;
}

function emptyImageState(): ImageUploadState {
  return {
    file: null,
    previewUrl: null,
    uploadedUrl: null,
    uploading: false,
    progress: 0,
  };
}

async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxW = 800;
      let w = img.width;
      let h = img.height;
      if (w > maxW) {
        h = Math.round((h * maxW) / w);
        w = maxW;
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.8);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

interface ImageUploadFieldProps {
  label: string;
  required?: boolean;
  icon: React.ElementType;
  state: ImageUploadState;
  onUpload: (file: File) => Promise<void>;
}

function ImageUploadField({
  label,
  required,
  icon: Icon,
  state,
  onUpload,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    await onUpload(f);
  };

  return (
    <div>
      <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
        {label} {required && <span className="text-red-400">*</span>}
      </Label>
      <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
        {state.previewUrl ? (
          <div className="relative">
            <img
              src={state.previewUrl}
              alt={label}
              className="w-full h-36 object-cover"
            />
            {state.uploading && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
                <div className="w-32 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${state.progress}%` }}
                  />
                </div>
                <span className="text-xs text-white">{state.progress}%</span>
              </div>
            )}
            {state.uploadedUrl && (
              <div className="absolute top-2 right-2 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
            )}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2.5 py-1 rounded-lg"
            >
              Change
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full h-28 flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-amber-400 hover:bg-gray-800/50 transition-colors"
            data-ocid={`delivery_register.${label.toLowerCase().replace(/\s+/g, "_")}.upload_button`}
          >
            <Icon className="w-7 h-7" />
            <span className="text-xs font-medium">Tap to upload {label}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

export default function DeliveryRegisterPage({
  setActivePage,
}: DeliveryRegisterPageProps) {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    vehicleType: "",
    vehicleNumber: "",
    bankOrUpiId: "",
  });

  const [aadhaar, setAadhaar] = useState<ImageUploadState>(emptyImageState());
  const [license, setLicense] = useState<ImageUploadState>(emptyImageState());
  const [pan, setPan] = useState<ImageUploadState>(emptyImageState());

  const uploadImage = async (
    file: File,
    setter: React.Dispatch<React.SetStateAction<ImageUploadState>>,
  ) => {
    const previewUrl = URL.createObjectURL(file);
    setter({
      file,
      previewUrl,
      uploadedUrl: null,
      uploading: true,
      progress: 0,
    });
    try {
      const compressed = await compressImage(file);
      const bytes = new Uint8Array(await compressed.arrayBuffer());
      const cfg = await loadConfig();
      const agentOptions = identity ? { identity } : {};
      const agent = new HttpAgent({ host: cfg.backend_host, ...agentOptions });
      const client = new StorageClient(
        cfg.bucket_name,
        cfg.storage_gateway_url,
        cfg.backend_canister_id,
        cfg.project_id,
        agent,
      );
      const { hash } = await client.putFile(bytes, (pct) => {
        setter((prev) => ({ ...prev, progress: pct }));
      });
      const directUrl = await client.getDirectURL(hash);
      setter({
        file,
        previewUrl,
        uploadedUrl: directUrl,
        uploading: false,
        progress: 100,
      });
    } catch (err) {
      console.error(err);
      setter({
        file,
        previewUrl,
        uploadedUrl: null,
        uploading: false,
        progress: 0,
      });
      toast.error("Upload failed. Please try again.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    if (!form.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }
    if (!form.phone.trim()) {
      toast.error("Phone number is required");
      return;
    }
    if (!aadhaar.uploadedUrl) {
      toast.error("Aadhaar card upload is required");
      return;
    }
    if (!form.vehicleType) {
      toast.error("Vehicle type is required");
      return;
    }

    setSubmitting(true);
    try {
      await (actor as unknown as ExtendedActor).registerDeliveryPartner(
        form.fullName.trim(),
        form.phone.trim(),
        form.email.trim(),
        form.address.trim(),
        aadhaar.uploadedUrl,
        license.uploadedUrl ?? "",
        pan.uploadedUrl ?? "",
        form.vehicleType,
        form.vehicleNumber.trim(),
        form.bankOrUpiId.trim(),
      );
      setSuccess(true);
      toast.success("Registration submitted!");
    } catch (err) {
      console.error(err);
      toast.error("Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center"
      >
        <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10 text-green-500" />
        </div>
        <h2 className="font-display font-bold text-2xl text-white mb-2">
          Registration Submitted!
        </h2>
        <p className="text-gray-400 text-sm mb-8 leading-relaxed">
          Your application is under review. You will be notified once the admin
          approves your request.
        </p>
        <Button
          onClick={() => setActivePage("delivery-login")}
          className="bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl px-8"
          data-ocid="delivery_register.back.button"
        >
          Go Back
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-8"
    >
      {/* Header */}
      <div className="sticky top-0 bg-gray-950/95 backdrop-blur z-10 flex items-center gap-3 px-4 py-3 border-b border-gray-800">
        <button
          type="button"
          onClick={() => setActivePage("delivery-login")}
          className="p-2 -ml-2 rounded-full hover:bg-gray-800 transition-colors"
          data-ocid="delivery_register.close_button"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <Truck className="w-5 h-5 text-amber-500" />
        <div>
          <h1 className="font-display font-bold text-lg text-white">
            Delivery Partner Registration
          </h1>
          <p className="text-xs text-gray-500">Fill all details carefully</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="px-4 pt-5 space-y-5">
        {/* Personal Info */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4 text-amber-500" />
            <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
              Personal Info
            </h2>
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Full Name <span className="text-red-400">*</span>
            </Label>
            <Input
              value={form.fullName}
              onChange={(e) =>
                setForm((p) => ({ ...p, fullName: e.target.value }))
              }
              placeholder="Rahul Kumar"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              data-ocid="delivery_register.name.input"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Phone Number <span className="text-red-400">*</span>
            </Label>
            <Input
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
              placeholder="9876543210"
              type="tel"
              inputMode="numeric"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              data-ocid="delivery_register.phone.input"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Email
            </Label>
            <Input
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              placeholder="rahul@email.com"
              type="email"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              data-ocid="delivery_register.email.input"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Full Address
            </Label>
            <Input
              value={form.address}
              onChange={(e) =>
                setForm((p) => ({ ...p, address: e.target.value }))
              }
              placeholder="House No, Street, City"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              data-ocid="delivery_register.address.input"
            />
          </div>
        </div>

        {/* Vehicle Info */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Truck className="w-4 h-4 text-amber-500" />
            <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
              Vehicle Info
            </h2>
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Vehicle Type <span className="text-red-400">*</span>
            </Label>
            <Select
              onValueChange={(v) => setForm((p) => ({ ...p, vehicleType: v }))}
            >
              <SelectTrigger
                className="bg-gray-800 border-gray-700 text-white"
                data-ocid="delivery_register.vehicle_type.select"
              >
                <SelectValue placeholder="Select vehicle type" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700">
                <SelectItem value="Bike">Bike</SelectItem>
                <SelectItem value="Scooter">Scooter</SelectItem>
                <SelectItem value="Cycle">Cycle</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Vehicle Number (Optional)
            </Label>
            <Input
              value={form.vehicleNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, vehicleNumber: e.target.value }))
              }
              placeholder="WB 32 AB 1234"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              data-ocid="delivery_register.vehicle_number.input"
            />
          </div>
        </div>

        {/* Payment Info */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <CreditCard className="w-4 h-4 text-amber-500" />
            <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
              Payment Details
            </h2>
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Bank Account / UPI ID
            </Label>
            <Input
              value={form.bankOrUpiId}
              onChange={(e) =>
                setForm((p) => ({ ...p, bankOrUpiId: e.target.value }))
              }
              placeholder="rahul@upi or bank account number"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              data-ocid="delivery_register.upi.input"
            />
          </div>
        </div>

        {/* Document Uploads */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-4 h-4 text-amber-500" />
            <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
              Documents
            </h2>
          </div>
          <ImageUploadField
            label="Aadhaar Card"
            required
            icon={Camera}
            state={aadhaar}
            onUpload={(f) => uploadImage(f, setAadhaar)}
          />
          <ImageUploadField
            label="Driving License"
            icon={Upload}
            state={license}
            onUpload={(f) => uploadImage(f, setLicense)}
          />
          <ImageUploadField
            label="PAN Card"
            icon={FileText}
            state={pan}
            onUpload={(f) => uploadImage(f, setPan)}
          />
        </div>

        <Button
          type="submit"
          disabled={
            submitting ||
            aadhaar.uploading ||
            license.uploading ||
            pan.uploading
          }
          className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-base rounded-xl py-6"
          data-ocid="delivery_register.submit_button"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Registration"
          )}
        </Button>

        <p className="text-center text-xs text-gray-500 pb-2">
          Your application will be reviewed by admin within 24-48 hours.
        </p>
      </form>
    </motion.div>
  );
}
