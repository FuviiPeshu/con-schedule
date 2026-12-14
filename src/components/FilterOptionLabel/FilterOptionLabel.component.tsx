import {
    FilterOptionCorner,
    FilterOptionLabel,
    FilterOptionName,
    FilterOptionNameFrame,
    FilterOptionSwatch,
} from "./FilterOptionLabel.styled";

interface FilterOptionLabelProps {
    label: string;
    color?: string;
}

export const FilterOptionLabelComponent = ({ label, color }: FilterOptionLabelProps) => (
    <FilterOptionLabel>
        <FilterOptionNameFrame>
            <FilterOptionName>{label}</FilterOptionName>
            {color && (
                <>
                    <FilterOptionCorner aria-hidden="true" data-corner="tr" $color={color} />
                    <FilterOptionCorner aria-hidden="true" data-corner="bl" $color={color} />
                </>
            )}
        </FilterOptionNameFrame>
        {color && (
            <FilterOptionSwatch role="img" aria-label={`${label} track color`} $color={color} />
        )}
    </FilterOptionLabel>
);
