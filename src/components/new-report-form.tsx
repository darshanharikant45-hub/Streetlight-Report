"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LocationPicker } from "@/components/location-picker";

export function NewReportForm() {
  const router = useRouter();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const file = formData.get("photo");
    if (!formData.get("latitude") || !formData.get("longitude")) {
      setError("Select the light’s location on the map before submitting.");
      return;
    }
    if (!(file instanceof File) || !file.size) {
      setError("Add a photo of the faulty streetlight.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP photo of 5 MB or smaller.");
      return;
    }
    setPending(true);
    try {
        const payload = new FormData();
        payload.set("photo", file);
        const response = await fetch("/api/uploads", {
          method: "POST",
          body: payload,
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "We couldn’t upload that photo.");
        const saved = await fetch("/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description: formData.get("description"),
            latitude: formData.get("latitude"),
            longitude: formData.get("longitude"),
            landmark: formData.get("landmark"),
            notes: formData.get("notes"),
            photoPath: result.path,
          }),
        });
        const report = await saved.json();
        if (!saved.ok) throw new Error(report.error || "Could not submit your report.");
        router.push(`/reports/${report.id}?submitted=1`);
    } catch (reason) {
        setPending(false);
        setError(
          reason instanceof Error
            ? reason.message
            : "We couldn’t upload that photo.",
        );
    }
  }
  return (
    <form onSubmit={submit}>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="field">
        <label htmlFor="description">
          What’s happening? <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          required
          minLength={12}
          maxLength={2000}
          placeholder="For example: The streetlight outside the library has been out for three nights…"
        />
        <span className="form-help">
          Include anything that might help the crew find or understand the
          problem.
        </span>
      </div>
      <div className="field">
        <label htmlFor="photo">
          Photo of the fault <span aria-hidden="true">*</span>
        </label>
        <div className="photo-drop">
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : "");
            }}
          />
          <div className="form-help" style={{ marginTop: 7 }}>
            JPG, PNG, or WebP · up to 5 MB
          </div>
          {preview && (
            <Image
              className="photo-preview"
              src={preview}
              alt="Preview of selected streetlight photo"
              width={800}
              height={500}
              unoptimized
            />
          )}
        </div>
      </div>
      <div className="field">
        <label>
          Pin the streetlight’s location <span aria-hidden="true">*</span>
        </label>
        <LocationPicker />
      </div>
      <div className="field">
        <label htmlFor="landmark">
          Nearby landmark <span className="form-help">(optional)</span>
        </label>
        <input
          id="landmark"
          name="landmark"
          maxLength={160}
          placeholder="Across from the public library"
        />
      </div>
      <div className="field">
        <label htmlFor="notes">
          Anything else we should know?{" "}
          <span className="form-help">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          maxLength={1500}
          placeholder="Access details, when you noticed it, or other helpful information"
          style={{ minHeight: 80 }}
        />
      </div>
      <button className="btn full" disabled={pending}>
        {pending ? (
          <>
            <span className="spinner" /> Sending your report…
          </>
        ) : (
          "Submit streetlight report"
        )}
      </button>
      <p className="form-help" style={{ textAlign: "center", marginTop: 11 }}>
        Your report and contact details are only shared with the city team.
      </p>
    </form>
  );
}
