import { useState } from "react";
import { Breadcrumb, FormField, Rating, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function RatingPage() {
  const [rating, setRating] = useState(4);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Rating", icon: "star" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Rating
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Service Health Score">
          <Rating value={rating} onChange={setRating} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
