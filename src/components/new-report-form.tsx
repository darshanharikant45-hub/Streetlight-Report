"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { createReport } from "@/app/actions/reports";
import { LocationPicker } from "@/components/location-picker";

export function NewReportForm() {
  const form = useRef<HTMLFormElement>(null);
  const bypass = useRef(false);
  const [preview, setPreview] = useState("");
  const [photoPath, setPhotoPath] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    if (bypass.current) {
      bypass.current = false;
      return;
    }
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const file = formData.get("photo");
    if (!formData.get("latitude") || !formData.get("longitude")) {
      setError("Select the light’s location on the map before submitting.");
      return;
    }
    if (!(file instanceof File) && !photoPath) {
      setError("Add a photo of the faulty streetlight.");
      return;
    }
    if (file instanceof File && file.size > 5 * 1024 * 1024) {
      setError("Your photo must be 5 MB or smaller.");
      return;
    }
    setPending(true);
    if (!photoPath && file instanceof File) {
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
        setPhotoPath(result.path);
        bypass.current = true;
        const hidden = form.current?.querySelector<HTMLInputElement>(
          "input[name=photoPath]",
        );
        if (hidden) hidden.value = result.path;
        form.current?.requestSubmit();
      } catch (reason) {
        setPending(false);
        setError(
          reason instanceof Error
            ? reason.message
            : "We couldn’t upload that photo.",
        );
      }
    } else {
      bypass.current = true;
      form.current?.requestSubmit();
    }
  }
  return (
    <form ref={form} action={createReport} onSubmit={submit}>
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
            required={!photoPath}
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : "");
              setPhotoPath("");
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
        <input type="hidden" name="photoPath" value={photoPath} />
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
