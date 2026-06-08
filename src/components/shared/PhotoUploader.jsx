import React, { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import UserAvatar from "@/components/shared/UserAvatar";

/**
 * Circular photo uploader.
 * Props:
 *   photoUrl  – current photo URL (or null)
 *   name      – display name for fallback initials
 *   onUploaded(url) – called with the new public URL after upload
 */
export default function PhotoUploader({ photoUrl, name, onUploaded }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type & size (max 5 MB)
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      alert("אנא בחרו קובץ תמונה (JPG, PNG, WEBP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("התמונה גדולה מדי. הגבלה: 5MB");
      return;
    }

    // Instant local preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setUploading(false);
    onUploaded(file_url);
  };

  const currentPhoto = preview || photoUrl;

  return (
    <div className="relative w-fit mx-auto">
      {/* Avatar circle */}
      <div className="w-24 h-24 rounded-full overflow-hidden ring-2 ring-border">
        {currentPhoto ? (
          <img src={currentPhoto} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/10">
            <UserAvatar name={name} size="xl" />
          </div>
        )}
        {/* Uploading overlay */}
        {uploading && (
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
            <Loader2 className="text-white animate-spin" size={24} />
          </div>
        )}
      </div>

      {/* Camera button */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="absolute bottom-0 end-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors disabled:opacity-60"
        aria-label="העלאת תמונה"
      >
        <Camera size={15} />
      </button>

      {/* Hidden file input — accept images, also allows camera on mobile */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}