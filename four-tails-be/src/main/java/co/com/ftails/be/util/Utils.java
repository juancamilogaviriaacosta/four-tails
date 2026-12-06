package co.com.ftails.be.util;

import co.com.ftails.be.entities.User;
import co.com.ftails.be.entities.UserPhoto;

import java.util.ArrayList;
import java.util.List;

public class Utils {

    public static List<UserPhoto> createPhotos(User user, String ... urls) {
        List<UserPhoto> photos = new ArrayList<>();
        for (int i = 0; i < urls.length ; i++) {
            UserPhoto photo = new UserPhoto();
            photo.setUrl(urls[i]);
            photo.setPrimary(i==0);
            photo.setUser(user);
            photos.add(photo);
        }
        return photos;
    }

    public static String bookingUpdated(String title, String message, String url) {
        return """
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>%s</title>
            </head>
            <body style="
                margin: 0;
                padding: 0;
                background-color: #f4f6f8;
                font-family: Arial, Helvetica, sans-serif;
                color: #333333;
            ">
                <table width="100%%" cellpadding="0" cellspacing="0"
                       role="presentation" style="padding: 35px 15px;">
                    <tr>
                        <td align="center">
                            <table width="100%%" cellpadding="0" cellspacing="0"
                                   role="presentation"
                                   style="
                                       max-width: 560px;
                                       background-color: #ffffff;
                                       border-radius: 12px;
                                       overflow: hidden;
                                   ">
                                <tr>
                                    <td style="
                                        background-color: #244b3c;
                                        padding: 28px 30px;
                                        text-align: center;
                                    ">
                                        <h1 style="
                                            margin: 0;
                                            color: #ffffff;
                                            font-size: 26px;
                                            letter-spacing: 1px;
                                        ">4 Tails</h1>
                                        <p style="
                                            margin: 8px 0 0;
                                            color: #dce9e1;
                                            font-size: 13px;
                                        ">Better care for happier pets</p>
                                    </td>
                                </tr>

                                <tr>
                                    <td style="padding: 35px 30px;">
                                        <h2 style="
                                            margin: 0 0 18px;
                                            color: #244b3c;
                                            font-size: 22px;
                                        ">%s</h2>

                                        <p style="
                                            margin: 0 0 28px;
                                            color: #555555;
                                            font-size: 15px;
                                            line-height: 1.7;
                                        ">%s</p>

                                        <table cellpadding="0" cellspacing="0"
                                               role="presentation">
                                            <tr>
                                                <td style="
                                                    background-color: #244b3c;
                                                    border-radius: 6px;
                                                ">
                                                    <a href="%s"
                                                       style="
                                                           display: inline-block;
                                                           padding: 14px 24px;
                                                           color: #ffffff;
                                                           text-decoration: none;
                                                           font-size: 14px;
                                                           font-weight: bold;
                                                       ">
                                                        View booking
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>

                                        <p style="
                                            margin: 30px 0 0;
                                            color: #777777;
                                            font-size: 13px;
                                            line-height: 1.6;
                                        ">
                                            If you have any questions, please
                                            contact our support team.
                                        </p>
                                    </td>
                                </tr>

                                <tr>
                                    <td style="
                                        background-color: #f4f6f8;
                                        padding: 22px 30px;
                                        text-align: center;
                                    ">
                                        <p style="
                                            margin: 0;
                                            color: #888888;
                                            font-size: 12px;
                                            line-height: 1.6;
                                        ">
                                            © 4 Tails. All rights reserved.<br>
                                            This is an automated notification.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """.formatted(
                escapeHtml(title),
                escapeHtml(title),
                escapeHtml(message),
                escapeHtml(url)
        );
    }

    private static String escapeHtml(String value) {
        if (value == null) {
            return "";
        }

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#x27;");
    }
}
