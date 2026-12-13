package co.com.ftails.be.repositories;

import co.com.ftails.be.dtos.AddressSearchCriteria;
import co.com.ftails.be.dtos.AddressSuggestionDto;
import lombok.AllArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.util.*;
import java.util.stream.Collectors;

@Repository
@AllArgsConstructor
public class AddressRepository {

    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;

    /*public List<AddressSuggestionDto> searchAddressSuggestions(String search) {

        String sql = """
            SELECT
                address_detail_pid,

                CONCAT_WS(', ',

                    NULLIF(
                        CONCAT_WS(' ',
                            NULLIF(building_name, ''),
                            NULLIF(
                                CONCAT_WS(' ',
                                    NULLIF(flat_type, ''),
                                    NULLIF(
                                        CONCAT_WS('',
                                            flat_number_prefix,
                                            flat_number::text,
                                            flat_number_suffix
                                        ), ''
                                    )
                                ), ''
                            ),
                            NULLIF(
                                CONCAT_WS(' ',
                                    NULLIF(level_type, ''),
                                    NULLIF(
                                        CONCAT_WS('',
                                            level_number_prefix,
                                            level_number::text,
                                            level_number_suffix
                                        ), ''
                                    )
                                ), ''
                            ),
                            NULLIF(
                                CONCAT_WS('',
                                    number_first_prefix,
                                    number_first::text,
                                    number_first_suffix
                                ) ||
                                CASE
                                    WHEN number_last IS NOT NULL
                                    THEN '-' || CONCAT(
                                        number_last_prefix,
                                        number_last::text,
                                        number_last_suffix
                                    )
                                    ELSE ''
                                END,
                                ''
                            ),
                            NULLIF(
                                CONCAT_WS(' ',
                                    NULLIF(street_name, ''),
                                    NULLIF(street_type_code, ''),
                                    NULLIF(street_suffix_type, '')
                                ), ''
                            )
                        ), ''
                    ),

                    NULLIF(locality_name, ''),

                    NULLIF(
                        CONCAT_WS(' ',
                            NULLIF(state_abbreviation, ''),
                            NULLIF(postcode, '')
                        ), ''
                    )

                ) AS address,

                latitude,
                longitude

            FROM gnaf.address_view

            WHERE number_first = 2
            AND street_name LIKE '%MYLNE%'
            AND street_type_code LIKE '%STREET%'
            AND locality_name LIKE '%TOOWOOMBA%'
            AND state_abbreviation = 'QLD'
            AND postcode LIKE '4350'
            AND latitude IS NOT NULL
            AND longitude IS NOT NULL

            LIMIT 10
            """;

        String[] tokens = search.trim().split("\\s+");

        List<String> streetPatterns = Arrays.stream(tokens)
                .filter(token -> token.length() >= 3)
                .filter(token -> !token.matches("\\d+"))
                .filter(token -> !isStreetType(token))
                .map(token -> "%" + token + "%")
                .toList();

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new AddressSuggestionDto(
                        rs.getString("address_detail_pid"),
                        rs.getString("address"),
                        rs.getBigDecimal("latitude").doubleValue(),
                        rs.getBigDecimal("longitude").doubleValue()
                ),
                streetPatterns
        );
    }*/

    private static final Map<String, String> STREET_TYPES = Map.ofEntries(
            Map.entry("STREET", "ST"),
            Map.entry("ST", "ST"),
            Map.entry("ROAD", "RD"),
            Map.entry("RD", "RD"),
            Map.entry("AVENUE", "AVE"),
            Map.entry("AVE", "AVE"),
            Map.entry("DRIVE", "DR"),
            Map.entry("DR", "DR"),
            Map.entry("COURT", "CT"),
            Map.entry("CT", "CT"),
            Map.entry("CRESCENT", "CRES"),
            Map.entry("CRES", "CRES"),
            Map.entry("PARADE", "PDE"),
            Map.entry("PDE", "PDE"),
            Map.entry("PLACE", "PL"),
            Map.entry("PL", "PL"),
            Map.entry("LANE", "LN"),
            Map.entry("LN", "LN"),
            Map.entry("HIGHWAY", "HWY"),
            Map.entry("HWY", "HWY"),
            Map.entry("TERRACE", "TCE"),
            Map.entry("TCE", "TCE"),
            Map.entry("CIRCUIT", "CCT"),
            Map.entry("CCT", "CCT"),
            Map.entry("CLOSE", "CL"),
            Map.entry("CL", "CL"),
            Map.entry("GROVE", "GR"),
            Map.entry("GR", "GR"),
            Map.entry("BOULEVARD", "BVD"),
            Map.entry("BVD", "BVD")
    );

    public AddressSearchCriteria parse(String search) {

        String normalized = search
                .toUpperCase(Locale.ROOT)
                .replaceAll("[^A-Z0-9 ]", " ")
                .trim()
                .replaceAll("\\s+", " ");

        List<String> tokens = new ArrayList<>(
                Arrays.asList(normalized.split(" "))
        );

        String streetTypeCode = null;

        Iterator<String> iterator = tokens.iterator();

        while (iterator.hasNext()) {
            String token = iterator.next();

            if (STREET_TYPES.containsKey(token)) {
                streetTypeCode = STREET_TYPES.get(token);
                iterator.remove();
                break;
            }
        }

        String searchTerms = String.join(" ", tokens);

        String streetTerms = tokens.stream()
                .filter(token -> !token.matches("\\d+"))
                .filter(token -> token.length() >= 3)
                .collect(Collectors.joining(" "));

        return new AddressSearchCriteria(
                searchTerms,
                streetTerms,
                streetTypeCode
        );
    }

    public List<AddressSuggestionDto> searchAddressSuggestions(String search) {
        String ADDRESS_SEARCH_SQL = """
                WITH search_tokens AS MATERIALIZED (
                    SELECT unnest(string_to_array(:searchTerms, ' ')) AS token
                ),
                
                street_candidates AS MATERIALIZED (
                    SELECT
                        street_locality_pid,
                        street_name,
                        street_type_code,
                        street_suffix_code
                    FROM gnaf.street_locality
                    WHERE street_name ILIKE ANY (
                        ARRAY(
                            SELECT '%' || token || '%'
                            FROM regexp_split_to_table(:streetTerms, ' ') AS token
                            WHERE length(token) >= 3
                        )
                    )
                ),
                
                candidate_addresses AS MATERIALIZED (
                    SELECT
                        ad.*,
                        sc.street_name,
                        sc.street_type_code,
                        sc.street_suffix_code
                    FROM street_candidates sc
                    JOIN gnaf.address_detail ad
                        ON ad.street_locality_pid = sc.street_locality_pid
                    WHERE ad.confidence > -1
                )
                
                SELECT
                    ad.address_detail_pid,
                
                    CONCAT_WS(', ',
                        NULLIF(
                            CONCAT_WS(' ',
                                NULLIF(ad.building_name, ''),
                                NULLIF(
                                    CONCAT_WS(' ',
                                        NULLIF(fta.name, ''),
                                        NULLIF(CONCAT(
                                            ad.flat_number_prefix,
                                            ad.flat_number::text,
                                            ad.flat_number_suffix
                                        ), '')
                                    ), ''
                                ),
                                NULLIF(
                                    CONCAT_WS(' ',
                                        NULLIF(lta.name, ''),
                                        NULLIF(CONCAT(
                                            ad.level_number_prefix,
                                            ad.level_number::text,
                                            ad.level_number_suffix
                                        ), '')
                                    ), ''
                                ),
                                NULLIF(CONCAT(
                                    ad.number_first_prefix,
                                    ad.number_first::text,
                                    ad.number_first_suffix,
                                    CASE
                                        WHEN ad.number_last IS NOT NULL
                                        THEN '-' || CONCAT(
                                            ad.number_last_prefix,
                                            ad.number_last::text,
                                            ad.number_last_suffix
                                        )
                                        ELSE ''
                                    END
                                ), ''),
                                NULLIF(CONCAT_WS(' ',
                                    NULLIF(ad.street_name, ''),
                                    NULLIF(ad.street_type_code, ''),
                                    NULLIF(ad.street_suffix_code, '')
                                ), '')
                            ), ''
                        ),
                        NULLIF(l.locality_name, ''),
                        NULLIF(CONCAT_WS(' ',
                            NULLIF(st.state_abbreviation, ''),
                            NULLIF(ad.postcode, '')
                        ), '')
                    ) AS address,
                
                    adg.latitude,
                    adg.longitude
                
                FROM candidate_addresses ad
                
                LEFT JOIN gnaf.flat_type_aut fta
                    ON fta.code = ad.flat_type_code
                
                LEFT JOIN gnaf.level_type_aut lta
                    ON lta.code = ad.level_type_code
                
                JOIN gnaf.locality l
                    ON l.locality_pid = ad.locality_pid
                
                JOIN gnaf.state st
                    ON st.state_pid = l.state_pid
                
                JOIN gnaf.address_default_geocode adg
                    ON adg.address_detail_pid = ad.address_detail_pid
                
                WHERE
                    adg.latitude IS NOT NULL
                    AND adg.longitude IS NOT NULL
                
                    -- Aplicar el tipo de vía si fue identificado.
                    AND (
                        CAST(:streetTypeCode AS text) IS NULL
                        OR ad.street_type_code = CAST(:streetTypeCode AS text)
                    )
                
                    -- Todos los términos deben coincidir con algún componente.
                    AND NOT EXISTS (
                        SELECT 1
                        FROM search_tokens t
                        WHERE NOT (
                            ad.street_name ILIKE '%' || t.token || '%'
                            OR l.locality_name ILIKE '%' || t.token || '%'
                            OR st.state_abbreviation ILIKE '%' || t.token || '%'
                            OR ad.postcode ILIKE '%' || t.token || '%'
                            OR ad.number_first::text = t.token
                            OR ad.number_last::text = t.token
                        )
                    )
                
                ORDER BY
                    ad.street_name,
                    ad.number_first NULLS LAST
                
                LIMIT 10;
        """;


        AddressSearchCriteria criteria = parse(search);
        if (criteria.streetTerms().isBlank()) {
            return List.of();
        }

        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("searchTerms", criteria.searchTerms(), Types.VARCHAR)
                .addValue("streetTerms", criteria.streetTerms(), Types.VARCHAR)
                .addValue("streetTypeCode", criteria.streetTypeCode(), Types.VARCHAR);

        return namedParameterJdbcTemplate.query(
                ADDRESS_SEARCH_SQL,
                params,
                (rs, rowNum) -> new AddressSuggestionDto(
                        rs.getString("address_detail_pid"),
                        rs.getString("address"),
                        rs.getDouble("latitude"),
                        rs.getDouble("longitude")
                )
        );
    }
}