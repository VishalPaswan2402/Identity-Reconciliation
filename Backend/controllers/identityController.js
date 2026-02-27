const express = require("express");
const pool = require("../config/database");

exports.identityContact = async (req, res) => {
    const { email = null, phoneNumber = null } = req.body;
    console.log(email,phoneNumber);
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // matching data of user...
        const [matched] = await connection.query(
            `SELECT * FROM Contact
       WHERE (email = ? OR phoneNumber = ?)
       AND deletedAt IS NULL`,
            [email, phoneNumber]
        );

        // No data found...
        if (matched.length === 0) {
            const [result] = await connection.query(
                `INSERT INTO Contact (email, phoneNumber, linkPrecedence)
         VALUES (?, ?, 'primary')`,
                [email, phoneNumber]
            );

            await connection.commit();

            return res.status(200).json({
                contact: {
                    primaryContactId: result.insertId,
                    emails: email ? [email] : [],
                    phoneNumbers: phoneNumber ? [phoneNumber] : [],
                    secondaryContactIds: [],
                },
            });
        }

        // primary ids search...
        const primaryIds = new Set();

        matched.forEach((c) => {
            if (c.linkPrecedence === "primary") {
                primaryIds.add(c.id);
            } else {
                primaryIds.add(c.linkedId);
            }
        });

        const idsArray = Array.from(primaryIds);

        // fetch data...
        const [allContacts] = await connection.query(
            `SELECT * FROM Contact
       WHERE (id IN (?) OR linkedId IN (?))
       AND deletedAt IS NULL`,
            [idsArray, idsArray]
        );

        // old primary ids
        const primaries = allContacts
            .filter((c) => c.linkPrecedence === "primary")
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

        const oldestPrimary = primaries[0];

        // primaries to secondary convert
        for (let primary of primaries.slice(1)) {
            await connection.query(
                `UPDATE Contact
         SET linkPrecedence='secondary',
             linkedId=?,
             updatedAt=NOW()
         WHERE id=?`,
                [oldestPrimary.id, primary.id]
            );
        }

        // if info exists provided...
        const emailExists = allContacts.some((c) => c.email === email);
        const phoneExists = allContacts.some(
            (c) => c.phoneNumber === phoneNumber
        );

        if ((!emailExists && email) || (!phoneExists && phoneNumber)) {
            await connection.query(
                `INSERT INTO Contact (email, phoneNumber, linkPrecedence, linkedId)
         VALUES (?, ?, 'secondary', ?)`,
                [email, phoneNumber, oldestPrimary.id]
            );
        }

        // Fetch updated data
        const [finalContacts] = await connection.query(
            `SELECT * FROM Contact
       WHERE id=? OR linkedId=?`,
            [oldestPrimary.id, oldestPrimary.id]
        );

        await connection.commit();

        const emails = [
            ...new Set(finalContacts.map((c) => c.email).filter(Boolean)),
        ];

        const phoneNumbers = [
            ...new Set(finalContacts.map((c) => c.phoneNumber).filter(Boolean)),
        ];

        const secondaryIds = finalContacts
            .filter((c) => c.linkPrecedence === "secondary")
            .map((c) => c.id);

        res.status(200).json({
            contact: {
                primaryContactId: oldestPrimary.id,
                emails,
                phoneNumbers,
                secondaryContactIds: secondaryIds,
            },
        });
    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: "Internal Server Error" });
    } finally {
        connection.release();
    }
}