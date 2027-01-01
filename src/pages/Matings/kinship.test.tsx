import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KinshipContext } from "./components/KinshipNote/KinshipContext";
import ParentSelects from "./components/ParentSelects";
import type { Mating, Rabbit } from "./types";

const rabbit = (over: Partial<Rabbit>): Rabbit => ({
  id: "x",
  name: "x",
  breed: "",
  gender: "male",
  cage_number: "",
  is_active: true,
  ...over,
});

// Форма окролу: самка зі злучки, самця обрано інакшого
function show(male: Rabbit, female: Rabbit) {
  render(
    <KinshipContext.Provider value={[male, female]}>
      <ParentSelects
        maleValue={male.id}
        femaleValue=""
        onMaleChange={() => {}}
        onFemaleChange={() => {}}
        mating={{ male_id: "інший", female_id: female.id } as Mating}
        idPrefix="t"
        males={[male]}
        females={[female]}
      />
    </KinshipContext.Provider>,
  );
}
describe("спорідненість у формі окролу", () => {
  it("брат і сестра: попередження про небезпеку", () => {
    const parents = { mother_id: "m", father_id: "f" };
    show(
      rabbit({ id: "a", ...parents }),
      rabbit({ id: "b", gender: "female", ...parents }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Рідний брат");
  });

  it("без батьків у родоводі: перевірити неможливо", () => {
    show(rabbit({ id: "a" }), rabbit({ id: "b", gender: "female" }));
    expect(screen.getByRole("status")).toHaveTextContent("Батьки не вказані");
  });
});

describe("зведені брат і сестра по батькові", () => {
  it("теж попереджає", () => {
    show(
      rabbit({ id: "a", mother_id: "m1", father_id: "f" }),
      rabbit({ id: "b", gender: "female", mother_id: "m2", father_id: "f" }),
    );
    expect(screen.getByText(/Увага, родичі|Парувати не варто/)).toBeVisible();
  });
});
