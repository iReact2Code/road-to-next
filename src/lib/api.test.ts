import { saveTeacherAvailability } from "@/lib/api";

describe("saveTeacherAvailability", () => {
  it("sends correct data to API", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true })) as jest.Mock;
    await saveTeacherAvailability({ availabilities: [], blockedTimes: [] });
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/teacher/availability",
      expect.objectContaining({ method: "POST" })
    );
  });
});
