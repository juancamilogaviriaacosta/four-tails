package co.com.ftails.be.dtos;

public record AddressSearchCriteria(
        String searchTerms,
        String streetTerms,
        String streetTypeCode
) {}