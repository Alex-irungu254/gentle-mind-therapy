from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('therapy', '0002_ebook_ebookpurchase'),
    ]

    operations = [
        migrations.AddField(
            model_name='bookingticket',
            name='zoom_meeting_id',
            field=models.CharField(blank=True, max_length=100),
        ),
        migrations.AddField(
            model_name='bookingticket',
            name='zoom_join_url',
            field=models.URLField(blank=True),
        ),
        migrations.AddField(
            model_name='bookingticket',
            name='zoom_start_url',
            field=models.URLField(blank=True, max_length=1000),
        ),
        migrations.AddField(
            model_name='bookingticket',
            name='zoom_password',
            field=models.CharField(blank=True, max_length=50),
        ),
        migrations.AddField(
            model_name='bookingticket',
            name='google_event_id',
            field=models.CharField(blank=True, max_length=200),
        ),
    ]
